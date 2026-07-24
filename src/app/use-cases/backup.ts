import type { AppContext } from '../container';
import {
  exportBundleSchema,
  EXPORT_FORMAT,
  EXPORT_SCHEMA_VERSION,
  type ExportBundle,
  type ExportedImage,
} from '@data/backup/export.schema';
import { ImportValidationError, ImportVersionError } from '@domain/shared/errors';
import { defaultSettings } from '@config/settings';
import { initialStreak } from '@domain/progression/streak';
import type { AppSettings } from '@config/settings';
import type { Dish } from '@domain/dish/dish.entity';
import type { DrawEvent } from '@domain/draw/draw.entity';
import type { CookingSession } from '@domain/cooking/cooking.entity';
import type { ProgressEvent } from '@domain/progression/progression.entity';

export const APP_VERSION = '1.0.0';
export const MAX_IMPORT_BYTES = 50 * 1024 * 1024;

async function blobToBase64(blob: Blob): Promise<string> {
  const buf = await blob.arrayBuffer();
  const bytes = new Uint8Array(buf);
  let binary = '';
  for (let i = 0; i < bytes.length; i++) binary += String.fromCharCode(bytes[i]!);
  return btoa(binary);
}

function base64ToBlob(base64: string, mimeType: string): Blob {
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
  return new Blob([bytes], { type: mimeType });
}

export async function buildExportBundle(
  ctx: AppContext,
  options: { includeImages: boolean },
): Promise<ExportBundle> {
  const now = ctx.clock.nowIso();
  const { repos } = ctx;
  const profile = (await repos.profile.get()) ?? {
    id: ctx.ids.create(),
    onboardingCompleted: false,
    createdAt: now,
    updatedAt: now,
  };
  const settings = (await repos.settings.get()) ?? defaultSettings(now);
  const dishes = await repos.dishes.list({ includeArchived: true });
  const drawEvents = await repos.draws.recent(100000);
  const cookingSessions = await repos.sessions.listAll();
  const progressEvents = await repos.progress.listEvents();
  const achievementUnlocks = await repos.progress.listAchievements();
  const dailyQuests = await repos.quests.listByPeriod(ctx.clock.localDate());
  const weeklyQuests = await repos.quests.listByPeriod(ctx.clock.localIsoWeek());

  let images: ExportedImage[] | undefined;
  if (options.includeImages) {
    const imageIds = new Set<string>();
    for (const d of dishes) if (d.imageId) imageIds.add(d.imageId);
    for (const s of cookingSessions) if (s.dish.imageId) imageIds.add(s.dish.imageId);
    images = [];
    for (const id of imageIds) {
      const asset = await repos.images.get(id);
      if (asset) {
        images.push({
          id: asset.id,
          mimeType: asset.mimeType,
          width: asset.width,
          height: asset.height,
          byteSize: asset.byteSize,
          base64: await blobToBase64(asset.blob),
          createdAt: asset.createdAt,
        });
      }
    }
  }

  return {
    format: EXPORT_FORMAT,
    schemaVersion: EXPORT_SCHEMA_VERSION,
    appVersion: APP_VERSION,
    exportedAt: now,
    profile,
    settings,
    dishes,
    ...(images ? { images } : {}),
    drawEvents,
    cookingSessions,
    progressEvents,
    achievementUnlocks,
    generatedQuests: [...dailyQuests, ...weeklyQuests],
  };
}

export function serializeExport(bundle: ExportBundle): string {
  return JSON.stringify(bundle, null, 2);
}

export interface ImportPreview {
  bundle: ExportBundle;
  schemaVersion: number;
  counts: Record<string, number>;
  invalidRecords: number;
  approxSizeBytes: number;
  referentialWarnings: string[];
}

/**
 * Parse + validate an import WITHOUT mutating any data. Rejects malformed,
 * oversized, unsupported-version, and invalid bundles. Imported content is
 * treated purely as data (never executed).
 */
export function validateImport(jsonText: string): ImportPreview {
  const approxSizeBytes = new Blob([jsonText]).size;
  if (approxSizeBytes > MAX_IMPORT_BYTES) {
    throw new ImportValidationError('Import file is too large.');
  }

  let raw: unknown;
  try {
    raw = JSON.parse(jsonText);
  } catch {
    throw new ImportValidationError('This file is not a valid Random Cook backup. Nothing was changed.');
  }

  if (typeof raw !== 'object' || raw === null || (raw as { format?: string }).format !== EXPORT_FORMAT) {
    throw new ImportValidationError('This file is not a valid Random Cook backup. Nothing was changed.');
  }
  const version = (raw as { schemaVersion?: number }).schemaVersion;
  if (typeof version !== 'number' || version > EXPORT_SCHEMA_VERSION) {
    throw new ImportVersionError('This backup uses a newer format than this app supports.');
  }

  const parsed = exportBundleSchema.safeParse(raw);
  if (!parsed.success) {
    throw new ImportValidationError(
      'This file is not a valid Random Cook backup. Nothing was changed.',
      parsed.error.issues,
    );
  }
  const bundle = parsed.data;

  // Referential integrity (warnings, not mutations).
  const dishIds = new Set(bundle.dishes.map((d) => d.id));
  const imageIds = new Set((bundle.images ?? []).map((i) => i.id));
  const warnings: string[] = [];
  for (const s of bundle.cookingSessions) {
    if (s.dish.imageId && bundle.images && !imageIds.has(s.dish.imageId)) {
      warnings.push(`Session ${s.id} references a missing image.`);
    }
  }
  for (const d of bundle.dishes) {
    if (d.imageId && bundle.images && !imageIds.has(d.imageId)) {
      warnings.push(`Dish ${d.name} references a missing image.`);
    }
  }
  void dishIds;

  // Duplicate source-key detection (deduped on apply).
  const seenKeys = new Set<string>();
  let dupKeys = 0;
  for (const e of bundle.progressEvents) {
    if (seenKeys.has(e.sourceKey)) dupKeys += 1;
    else seenKeys.add(e.sourceKey);
  }
  if (dupKeys > 0) warnings.push(`${dupKeys} duplicate progression source keys will be deduplicated.`);

  return {
    bundle,
    schemaVersion: version,
    counts: {
      dishes: bundle.dishes.length,
      images: bundle.images?.length ?? 0,
      drawEvents: bundle.drawEvents.length,
      cookingSessions: bundle.cookingSessions.length,
      progressEvents: bundle.progressEvents.length,
      achievementUnlocks: bundle.achievementUnlocks.length,
      generatedQuests: bundle.generatedQuests.length,
    },
    invalidRecords: 0,
    approxSizeBytes,
    referentialWarnings: warnings,
  };
}

/** Apply a validated bundle transactionally (replace-all or merge). */
export async function applyImport(
  ctx: AppContext,
  bundle: ExportBundle,
  mode: 'replace' | 'merge',
): Promise<void> {
  const db = ctx.repos.db;
  await db.transaction(
    'rw',
    [
      db.dishes,
      db.images,
      db.drawEvents,
      db.cookingSessions,
      db.progressEvents,
      db.achievementUnlocks,
      db.generatedQuests,
      db.profiles,
      db.settings,
      db.streak,
    ],
    async () => {
      if (mode === 'replace') {
        await Promise.all([
          db.dishes.clear(),
          db.images.clear(),
          db.drawEvents.clear(),
          db.cookingSessions.clear(),
          db.progressEvents.clear(),
          db.achievementUnlocks.clear(),
          db.generatedQuests.clear(),
          db.profiles.clear(),
        ]);
      }

      await db.profiles.put(bundle.profile);
      await db.settings.put(bundle.settings as unknown as AppSettings);
      await db.dishes.bulkPut(bundle.dishes as unknown as Dish[]);
      await db.drawEvents.bulkPut(bundle.drawEvents as unknown as DrawEvent[]);
      await db.cookingSessions.bulkPut(bundle.cookingSessions as unknown as CookingSession[]);

      for (const img of bundle.images ?? []) {
        await db.images.put({
          id: img.id,
          blob: base64ToBlob(img.base64, img.mimeType),
          mimeType: img.mimeType,
          width: img.width,
          height: img.height,
          byteSize: img.byteSize,
          createdAt: img.createdAt,
        });
      }

      // Deduplicate progression by sourceKey.
      const existing = await db.progressEvents.toArray();
      const keys = new Set(existing.map((e) => e.sourceKey));
      for (const e of bundle.progressEvents) {
        if (!keys.has(e.sourceKey)) {
          keys.add(e.sourceKey);
          await db.progressEvents.put(e as unknown as ProgressEvent);
        }
      }
      const existingAch = await db.achievementUnlocks.toArray();
      const achCodes = new Set(existingAch.map((a) => a.achievementCode));
      for (const a of bundle.achievementUnlocks) {
        if (!achCodes.has(a.achievementCode)) {
          achCodes.add(a.achievementCode);
          await db.achievementUnlocks.put(a);
        }
      }
      for (const q of bundle.generatedQuests) await db.generatedQuests.put(q);

      // Recalculate streak cache from imported state or reset baseline.
      const streak = await db.streak.get('streak');
      if (!streak) await db.streak.put({ id: 'streak', ...initialStreak(ctx.clock.nowIso()) });
    },
  );
}

/** Delete all local data (used by the reset flow after typed confirmation). */
export async function deleteAllLocalData(ctx: AppContext): Promise<void> {
  const db = ctx.repos.db;
  await db.transaction(
    'rw',
    [
      db.dishes,
      db.images,
      db.drawEvents,
      db.cookingSessions,
      db.progressEvents,
      db.achievementUnlocks,
      db.generatedQuests,
      db.profiles,
      db.settings,
      db.streak,
      db.meta,
    ],
    async () => {
      await Promise.all([
        db.dishes.clear(),
        db.images.clear(),
        db.drawEvents.clear(),
        db.cookingSessions.clear(),
        db.progressEvents.clear(),
        db.achievementUnlocks.clear(),
        db.generatedQuests.clear(),
        db.profiles.clear(),
        db.settings.clear(),
        db.streak.clear(),
        db.meta.clear(),
      ]);
    },
  );
}

/** Reset progression only: writes a reset baseline event (history preserved). */
export async function resetProgression(ctx: AppContext): Promise<void> {
  const now = ctx.clock.nowIso();
  await ctx.repos.progress.append({
    id: ctx.ids.create(),
    type: 'progression_reset',
    sourceKey: `progression-reset:${now}`,
    xpDelta: 0,
    coinDelta: 0,
    localDateKey: ctx.clock.localDate(),
    isoWeekKey: ctx.clock.localIsoWeek(),
    metadata: {},
    createdAt: now,
  });
  await ctx.repos.streak.put(initialStreak(now));
}
