import { describe, it, expect, afterEach } from 'vitest';
import { makeTestHarness, type TestHarness } from '@test/app-context';
import * as cookbook from '@app/use-cases/cookbook';
import * as cooking from '@app/use-cases/cooking';
import * as draw from '@app/use-cases/draw';
import * as onboarding from '@app/use-cases/onboarding';
import * as backup from '@app/use-cases/backup';
import { getProgressState } from '@app/use-cases/progression';
import { DEFAULT_DRAW_FILTERS } from '@domain/draw/draw.entity';
import type { DishFormValues } from '@domain/dish/dish.schema';

function form(name: string, complete = true): DishFormValues {
  return {
    name,
    mealTypes: ['dinner'],
    dietaryLabels: [],
    tags: [],
    ingredients: complete ? [{ id: '', name: 'Salt', optional: false, position: 0 }] : [],
    steps: complete ? [{ id: '', instruction: 'Cook it', position: 0 }] : [],
  };
}

let h: TestHarness;
afterEach(async () => {
  if (h) await h.close();
});

describe('cookbook persistence', () => {
  it('creates, lists, archives, and restores dishes', async () => {
    h = makeTestHarness();
    await onboarding.ensureBootstrap(h.ctx);
    const dish = await cookbook.createDish(h.ctx, form('Soup'));
    expect((await cookbook.searchDishes(h.ctx)).map((d) => d.name)).toContain('Soup');

    await cookbook.archiveDish(h.ctx, dish.id);
    expect(await cookbook.searchDishes(h.ctx)).toHaveLength(0);
    expect(await cookbook.searchDishes(h.ctx, { includeArchived: true })).toHaveLength(1);

    await cookbook.restoreDish(h.ctx, dish.id);
    expect(await cookbook.searchDishes(h.ctx)).toHaveLength(1);
  });

  it('search is case-insensitive on name', async () => {
    h = makeTestHarness();
    await cookbook.createDish(h.ctx, form('Nasi Goreng'));
    await cookbook.createDish(h.ctx, form('Tomato Pasta'));
    expect(await cookbook.searchDishes(h.ctx, { search: 'nasi' })).toHaveLength(1);
  });

  it('awards 30 XP for the first complete dish', async () => {
    h = makeTestHarness();
    await cookbook.createDish(h.ctx, form('First'));
    const state = await getProgressState(h.ctx);
    expect(state.totalXp).toBe(30);
  });
});

describe('cooking completion idempotency', () => {
  it('completes once and returns the same reward on retry', async () => {
    h = makeTestHarness();
    await onboarding.ensureBootstrap(h.ctx);
    const dish = await cookbook.createDish(h.ctx, form('Egg Fried Rice'));
    const session = await cooking.acceptQuest(h.ctx, dish.id);

    const first = await cooking.completeCooking(h.ctx, session.id);
    const second = await cooking.completeCooking(h.ctx, session.id);

    expect(first.xpAwarded).toBe(second.xpAwarded);
    expect(first.progressEventIds.length).toBe(second.progressEventIds.length);

    const completed = await h.ctx.repos.sessions.listCompleted();
    expect(completed).toHaveLength(1);

    // Ledger should include exactly one cooking_completed event.
    const events = await h.ctx.repos.progress.listEvents();
    expect(events.filter((e) => e.type === 'cooking_completed')).toHaveLength(1);
    // FIRST_COOK + FIRST_DRAW-independent achievements unlocked once.
    expect(first.achievementCodes).toContain('FIRST_COOK');
  });

  it('prevents a second active session without force', async () => {
    h = makeTestHarness();
    const a = await cookbook.createDish(h.ctx, form('A'));
    const b = await cookbook.createDish(h.ctx, form('B'));
    await cooking.acceptQuest(h.ctx, a.id);
    await expect(cooking.acceptQuest(h.ctx, b.id)).rejects.toThrow();
  });

  it('does not remove XP when abandoning', async () => {
    h = makeTestHarness();
    const dish = await cookbook.createDish(h.ctx, form('C'));
    const before = (await getProgressState(h.ctx)).totalXp;
    const session = await cooking.acceptQuest(h.ctx, dish.id);
    await cooking.abandonQuest(h.ctx, session.id);
    const after = (await getProgressState(h.ctx)).totalXp;
    expect(after).toBe(before);
  });
});

describe('draw persistence', () => {
  it('persists a resolved draw that reloads identically', async () => {
    h = makeTestHarness();
    await cookbook.createDish(h.ctx, form('A'));
    await cookbook.createDish(h.ctx, form('B'));
    const result = await draw.performDraw(h.ctx, { ...DEFAULT_DRAW_FILTERS, excludeRecentlyCooked: false });
    expect(result.drawEvent).toBeDefined();
    const reloaded = await draw.getDrawEvent(h.ctx, result.drawEvent!.id);
    expect(reloaded?.selectedDishId).toBe(result.drawEvent!.selectedDishId);
  });

  it('reroll is free (no progress event) and links to the previous draw', async () => {
    h = makeTestHarness();
    await cookbook.createDish(h.ctx, form('A'));
    await cookbook.createDish(h.ctx, form('B'));
    const first = await draw.performDraw(h.ctx, { ...DEFAULT_DRAW_FILTERS, excludeRecentlyCooked: false });
    const xpBefore = (await getProgressState(h.ctx)).totalXp;
    const second = await draw.reroll(h.ctx, first.drawEvent!.id);
    expect(second.drawEvent?.rerollFromDrawId).toBe(first.drawEvent!.id);
    const prev = await draw.getDrawEvent(h.ctx, first.drawEvent!.id);
    expect(prev?.action).toBe('rerolled');
    expect((await getProgressState(h.ctx)).totalXp).toBe(xpBefore);
  });
});

describe('backup round trip', () => {
  it('exports and re-imports (replace) preserving dishes and reward idempotency', async () => {
    h = makeTestHarness();
    await onboarding.ensureBootstrap(h.ctx);
    const dish = await cookbook.createDish(h.ctx, form('Backup Dish'));
    const session = await cooking.acceptQuest(h.ctx, dish.id);
    await cooking.completeCooking(h.ctx, session.id);

    const bundle = await backup.buildExportBundle(h.ctx, { includeImages: false });
    const json = backup.serializeExport(bundle);

    const preview = backup.validateImport(json);
    expect(preview.counts.dishes).toBe(1);
    expect(preview.counts.cookingSessions).toBe(1);

    await backup.applyImport(h.ctx, preview.bundle, 'replace');
    const dishes = await cookbook.searchDishes(h.ctx, { includeArchived: true });
    expect(dishes).toHaveLength(1);
    // Progression dedupe keeps a single cooking_completed event.
    const events = await h.ctx.repos.progress.listEvents();
    expect(events.filter((e) => e.type === 'cooking_completed')).toHaveLength(1);
  });

  it('rejects an invalid import without mutating data', async () => {
    h = makeTestHarness();
    await cookbook.createDish(h.ctx, form('Keep Me'));
    expect(() => backup.validateImport('not json')).toThrow();
    expect(() => backup.validateImport('{"format":"random-cook-backup","schemaVersion":99}')).toThrow();
    // data untouched
    expect(await cookbook.searchDishes(h.ctx)).toHaveLength(1);
  });

  it('treats script-like recipe text as inert data', async () => {
    h = makeTestHarness();
    const payload = form('<script>alert(1)</script>');
    await cookbook.createDish(h.ctx, payload);
    const bundle = await backup.buildExportBundle(h.ctx, { includeImages: false });
    const preview = backup.validateImport(backup.serializeExport(bundle));
    expect(preview.bundle.dishes[0]!.name).toBe('<script>alert(1)</script>');
  });
});
