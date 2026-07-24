import { describe, it, expect } from 'vitest';
import { isCompleteRecipe } from '@domain/dish/dish.rules';
import { createDishFromForm, duplicateDish } from '@domain/dish/dish.factory';
import { buildSnapshot, createSession, completeStep, allStepsComplete } from '@domain/cooking/session.rules';
import { planCompletionRewards } from '@domain/cooking/completion.rules';
import { FakeClock, SequentialIds } from '@test/doubles';
import { makeCompleteDish } from '@test/factories';

const deps = () => ({ clock: new FakeClock('2026-07-20T10:00:00.000Z'), ids: new SequentialIds() });

describe('dish rules & factory', () => {
  it('flags complete vs incomplete recipes', () => {
    expect(isCompleteRecipe({ ingredients: [], steps: [] })).toBe(false);
    expect(
      isCompleteRecipe({
        ingredients: [{ id: '1', name: 'Egg', optional: false, position: 0 }],
        steps: [{ id: '1', instruction: 'Fry', position: 0 }],
      }),
    ).toBe(true);
  });

  it('creates a dish with normalized positions and new ids', () => {
    const dish = createDishFromForm(
      {
        name: '  Pasta  ',
        mealTypes: ['dinner'],
        dietaryLabels: [],
        tags: [],
        ingredients: [
          { id: '', name: 'Pasta', optional: false, position: 5 },
          { id: '', name: '', optional: false, position: 2 },
        ],
        steps: [{ id: '', instruction: 'Boil', position: 9 }],
      },
      deps(),
    );
    expect(dish.name).toBe('Pasta');
    expect(dish.ingredients).toHaveLength(1); // blank ingredient dropped
    expect(dish.ingredients[0]!.position).toBe(0);
    expect(dish.status).toBe('active');
  });

  it('duplicate resets favorite/status and gets new ids', () => {
    const src = makeCompleteDish({ favorite: true });
    const copy = duplicateDish(src, deps());
    expect(copy.id).not.toBe(src.id);
    expect(copy.favorite).toBe(false);
    expect(copy.name).toContain('(copy)');
  });
});

describe('cooking snapshot immutability', () => {
  it('snapshot does not change when the source dish is later mutated', () => {
    const dish = makeCompleteDish({ name: 'Original' });
    const snap = buildSnapshot(dish, '2026-07-20T10:00:00.000Z');
    dish.name = 'Edited';
    dish.ingredients[0]!.name = 'Changed';
    expect(snap.name).toBe('Original');
    expect(snap.ingredients[0]!.name).toBe('Salt');
  });

  it('completing all steps marks the session complete', () => {
    const dish = makeCompleteDish();
    const session = createSession(dish, deps());
    const after = completeStep(session, 'step-1', '2026-07-20T10:05:00.000Z');
    expect(allStepsComplete(after)).toBe(true);
  });
});

describe('completion reward plan', () => {
  it('awards completion + first-time on a never-cooked dish', () => {
    const dish = makeCompleteDish({ id: 'd1' });
    const session = createSession(dish, deps());
    const rewards = planCompletionRewards(session, {
      previouslyCookedDishIds: new Set(),
      recentCompletionDishIds: [],
    });
    const types = rewards.map((r) => r.type);
    expect(types).toContain('cooking_completed');
    expect(types).toContain('unique_dish_completed');
    expect(types).not.toContain('variety_bonus');
  });

  it('awards variety bonus for a previously-cooked dish outside the recent window', () => {
    const dish = makeCompleteDish({ id: 'd1' });
    const session = createSession(dish, deps());
    const rewards = planCompletionRewards(session, {
      previouslyCookedDishIds: new Set(['d1']),
      recentCompletionDishIds: ['x', 'y'],
    });
    const types = rewards.map((r) => r.type);
    expect(types).toContain('variety_bonus');
    expect(types).not.toContain('unique_dish_completed');
  });
});
