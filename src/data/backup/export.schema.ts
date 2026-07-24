import { z } from 'zod';
import { dishSchema } from '@domain/dish/dish.schema';
import { drawFiltersSchema, drawWeightPolicySchema } from '@domain/draw/filters.schema';

export const EXPORT_FORMAT = 'random-cook-backup';
export const EXPORT_SCHEMA_VERSION = 1;

const iso = z.string().min(1);

const drawEventSchema = z.object({
  id: z.string().min(1),
  filters: drawFiltersSchema,
  policy: drawWeightPolicySchema,
  eligibleDishIds: z.array(z.string()),
  selectedDishId: z.string().optional(),
  weights: z.record(z.string(), z.number()).optional(),
  reasons: z.array(z.object({ code: z.string(), label: z.string() })),
  relaxedRules: z.array(
    z.object({ code: z.enum(['recent-history', 'immediate-repeat']), explanation: z.string() }),
  ),
  action: z.enum(['pending', 'accepted', 'rerolled', 'skipped']),
  rerollFromDrawId: z.string().optional(),
  createdAt: iso,
  resolvedAt: iso.optional(),
});

const snapshotSchema = z.object({
  sourceDishId: z.string(),
  name: z.string(),
  description: z.string().optional(),
  imageId: z.string().optional(),
  servings: z.number().optional(),
  durationMinutes: z.number().optional(),
  difficulty: z.enum(['easy', 'medium', 'hard']).optional(),
  cuisine: z.string().optional(),
  mealTypes: z.array(z.string()),
  dietaryLabels: z.array(z.string()),
  tags: z.array(z.string()),
  ingredients: z.array(z.any()),
  steps: z.array(z.any()),
  snapshotAt: iso,
});

const cookingSessionSchema = z.object({
  id: z.string().min(1),
  drawEventId: z.string().optional(),
  sourceDishId: z.string(),
  dish: snapshotSchema,
  status: z.enum(['active', 'completed', 'abandoned']),
  checkedIngredientIds: z.array(z.string()),
  completedStepIds: z.array(z.string()),
  currentStepId: z.string().optional(),
  startedAt: iso,
  updatedAt: iso,
  completedAt: iso.optional(),
  abandonedAt: iso.optional(),
  actualServings: z.number().optional(),
  rating: z.union([z.literal(1), z.literal(2), z.literal(3), z.literal(4), z.literal(5)]).optional(),
  note: z.string().optional(),
  rewardSummary: z
    .object({
      progressEventIds: z.array(z.string()),
      xpAwarded: z.number(),
      coinsAwarded: z.number(),
      achievementCodes: z.array(z.string()),
      resultingLevel: z.number(),
    })
    .optional(),
});

const progressEventSchema = z.object({
  id: z.string().min(1),
  type: z.string(),
  sourceKey: z.string().min(1),
  xpDelta: z.number(),
  coinDelta: z.number(),
  localDateKey: z.string(),
  isoWeekKey: z.string(),
  metadata: z.record(z.string(), z.union([z.string(), z.number(), z.boolean(), z.null()])),
  createdAt: iso,
});

const achievementUnlockSchema = z.object({
  id: z.string().min(1),
  achievementCode: z.string(),
  sourceProgressEventId: z.string(),
  unlockedAt: iso,
});

const generatedQuestSchema = z.object({
  id: z.string().min(1),
  code: z.string(),
  cadence: z.enum(['daily', 'weekly']),
  periodKey: z.string(),
  target: z.number(),
  progress: z.number(),
  status: z.enum(['active', 'completed', 'expired', 'swapped']),
  rewardXp: z.number(),
  rewardCoins: z.number(),
  generatedAt: iso,
  completedAt: iso.optional(),
});

const profileSchema = z.object({
  id: z.string().min(1),
  displayName: z.string().optional(),
  onboardingCompleted: z.boolean(),
  createdAt: iso,
  updatedAt: iso,
});

const settingsSchema = z.object({
  id: z.literal('app-settings'),
  theme: z.enum(['system', 'light', 'dark']),
  motion: z.enum(['system', 'full', 'reduced']),
  soundEnabled: z.boolean(),
  hapticsEnabled: z.boolean(),
  celebrationEnabled: z.boolean(),
  streakVisible: z.boolean(),
  drawAnimationMs: z.number(),
  drawPolicy: drawWeightPolicySchema,
  defaultFilters: drawFiltersSchema,
  locale: z.string(),
  updatedAt: iso,
});

const exportedImageSchema = z.object({
  id: z.string().min(1),
  mimeType: z.string(),
  width: z.number(),
  height: z.number(),
  byteSize: z.number(),
  base64: z.string(),
  createdAt: iso,
});

export const exportBundleSchema = z.object({
  format: z.literal(EXPORT_FORMAT),
  schemaVersion: z.number().int().positive(),
  appVersion: z.string(),
  exportedAt: iso,
  profile: profileSchema,
  settings: settingsSchema,
  dishes: z.array(dishSchema),
  images: z.array(exportedImageSchema).optional(),
  drawEvents: z.array(drawEventSchema),
  cookingSessions: z.array(cookingSessionSchema),
  progressEvents: z.array(progressEventSchema),
  achievementUnlocks: z.array(achievementUnlockSchema),
  generatedQuests: z.array(generatedQuestSchema),
});

export type ExportBundle = z.infer<typeof exportBundleSchema>;
export type ExportedImage = z.infer<typeof exportedImageSchema>;
