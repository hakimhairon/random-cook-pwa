import { describe, it, expect } from 'vitest';
import { runDrawPipeline, type DrawPipelineInput } from '@domain/draw/draw.pipeline';
import { DEFAULT_DRAW_POLICY, DEFAULT_DRAW_FILTERS } from '@domain/draw/draw.entity';
import { selectWeighted } from '@domain/draw/select-weighted';
import { SequenceRandom, SeededRandom } from '@test/doubles';
import { makeDish } from '@test/factories';
import type { Dish } from '@domain/dish/dish.entity';

const NOW = new Date('2026-07-20T18:00:00.000Z');

function baseInput(dishes: Dish[], overrides: Partial<DrawPipelineInput> = {}): DrawPipelineInput {
  return {
    dishes,
    filters: { ...DEFAULT_DRAW_FILTERS, excludeRecentlyCooked: false },
    policy: DEFAULT_DRAW_POLICY,
    now: NOW,
    recentCompletions: [],
    cookedDishIds: new Set<string>(),
    ...overrides,
  };
}

describe('draw pipeline — eligibility invariants', () => {
  it('selects an eligible dish and reports reasons', () => {
    const dishes = [makeDish({ id: 'a' }), makeDish({ id: 'b' })];
    const outcome = runDrawPipeline(baseInput(dishes), new SequenceRandom([0.1]));
    expect(outcome.kind).toBe('selected');
    if (outcome.kind === 'selected') {
      expect(outcome.eligibleDishIds).toContain(outcome.dishId);
    }
  });

  it('never selects an archived dish', () => {
    const dishes = [
      makeDish({ id: 'active' }),
      makeDish({ id: 'archived', status: 'archived' }),
    ];
    const outcome = runDrawPipeline(baseInput(dishes), new SequenceRandom([0.99]));
    expect(outcome.kind).toBe('selected');
    if (outcome.kind === 'selected') {
      expect(outcome.dishId).toBe('active');
      expect(outcome.eligibleDishIds).not.toContain('archived');
    }
  });

  it('never selects a dish in cooldown', () => {
    const dishes = [
      makeDish({ id: 'ready' }),
      makeDish({ id: 'cooling', cooldownUntil: '2026-07-21T00:00:00.000Z' }),
    ];
    const outcome = runDrawPipeline(baseInput(dishes), new SequenceRandom([0.99]));
    if (outcome.kind === 'selected') {
      expect(outcome.eligibleDishIds).not.toContain('cooling');
    }
  });

  it('applies AND across groups, OR within a group', () => {
    const dishes = [
      makeDish({ id: 'match', mealTypes: ['dinner'], difficulty: 'easy' }),
      makeDish({ id: 'wrong-meal', mealTypes: ['breakfast'], difficulty: 'easy' }),
      makeDish({ id: 'wrong-diff', mealTypes: ['dinner'], difficulty: 'hard' }),
    ];
    const outcome = runDrawPipeline(
      baseInput(dishes, {
        filters: {
          ...DEFAULT_DRAW_FILTERS,
          excludeRecentlyCooked: false,
          mealTypes: ['dinner', 'lunch'],
          difficulties: ['easy'],
        },
      }),
      new SequenceRandom([0.5]),
    );
    if (outcome.kind === 'selected') {
      expect(outcome.eligibleDishIds).toEqual(['match']);
    }
  });

  it('excludes unknown duration from a max-duration filter', () => {
    const dishes = [
      makeDish({ id: 'known', durationMinutes: 20 }),
      makeDish({ id: 'unknown' }),
    ];
    const outcome = runDrawPipeline(
      baseInput(dishes, {
        filters: { ...DEFAULT_DRAW_FILTERS, excludeRecentlyCooked: false, maxDurationMinutes: 30 },
      }),
      new SequenceRandom([0.9]),
    );
    if (outcome.kind === 'selected') {
      expect(outcome.eligibleDishIds).toEqual(['known']);
    }
  });

  it('excludes the immediately-repeated dish when an alternative exists', () => {
    const dishes = [makeDish({ id: 'a' }), makeDish({ id: 'b' })];
    const outcome = runDrawPipeline(
      baseInput(dishes, { lastAcceptedDishId: 'a' }),
      new SequenceRandom([0]),
    );
    if (outcome.kind === 'selected') {
      expect(outcome.dishId).toBe('b');
    }
  });

  it('keeps the only dish even if it was last accepted (no alternative)', () => {
    const dishes = [makeDish({ id: 'a' })];
    const outcome = runDrawPipeline(
      baseInput(dishes, { lastAcceptedDishId: 'a' }),
      new SequenceRandom([0]),
    );
    expect(outcome.kind).toBe('selected');
    if (outcome.kind === 'selected') {
      expect(outcome.dishId).toBe('a');
      expect(outcome.relaxedRules.map((r) => r.code)).toContain('immediate-repeat');
    }
  });

  it('relaxes recent-history when it would empty the pool and explains it', () => {
    const dishes = [makeDish({ id: 'a' }), makeDish({ id: 'b' })];
    const outcome = runDrawPipeline(
      baseInput(dishes, {
        filters: { ...DEFAULT_DRAW_FILTERS, excludeRecentlyCooked: true },
        recentCompletions: ['a', 'b'],
        policy: { ...DEFAULT_DRAW_POLICY, recentHistoryWindow: 3 },
      }),
      new SequenceRandom([0.99]),
    );
    expect(outcome.kind).toBe('selected');
    if (outcome.kind === 'selected') {
      expect(outcome.relaxedRules.map((r) => r.code)).toContain('recent-history');
      // Least-recent restored: 'b' is older than 'a' in recent list.
      expect(outcome.dishId).toBe('b');
    }
  });

  it('returns an empty outcome with counts + relaxations when nothing matches', () => {
    const dishes = [makeDish({ id: 'a', mealTypes: ['breakfast'] })];
    const outcome = runDrawPipeline(
      baseInput(dishes, {
        filters: { ...DEFAULT_DRAW_FILTERS, excludeRecentlyCooked: false, mealTypes: ['dinner'] },
      }),
      new SequenceRandom([0.5]),
    );
    expect(outcome.kind).toBe('empty');
    if (outcome.kind === 'empty') {
      expect(outcome.failureCounts.some((c) => c.matchingCount === 0)).toBe(true);
      expect(outcome.suggestedRelaxations.some((r) => r.code === 'clearAll')).toBe(true);
    }
  });

  it('never selects an ineligible dish across 10,000 randomized draws', () => {
    const dishes: Dish[] = Array.from({ length: 40 }, (_, i) =>
      makeDish({
        id: `d${i}`,
        status: i % 7 === 0 ? 'archived' : 'active',
        favorite: i % 3 === 0,
        mealTypes: i % 2 === 0 ? ['dinner'] : ['lunch'],
        difficulty: i % 2 === 0 ? 'easy' : 'medium',
        durationMinutes: 10 + (i % 5) * 10,
        cooldownUntil: i % 11 === 0 ? '2026-07-21T00:00:00.000Z' : undefined,
      }),
    );
    const rng = new SeededRandom(12345);
    for (let iter = 0; iter < 10000; iter++) {
      const r = rng.nextFloat();
      const filters = {
        ...DEFAULT_DRAW_FILTERS,
        excludeRecentlyCooked: r > 0.5,
        mealTypes: r > 0.66 ? (['dinner'] as const).slice() : [],
        difficulties: r > 0.8 ? (['easy'] as const).slice() : [],
        maxDurationMinutes: r > 0.4 ? 30 : undefined,
        favoritesOnly: r > 0.9,
      };
      const recent = dishes.slice(0, 5).map((d) => d.id);
      const outcome = runDrawPipeline(
        baseInput(dishes, {
          filters: filters as DrawPipelineInput['filters'],
          recentCompletions: recent,
          lastAcceptedDishId: dishes[3]!.id,
        }),
        rng,
      );
      if (outcome.kind === 'selected') {
        const dish = dishes.find((d) => d.id === outcome.dishId)!;
        expect(dish.status).toBe('active');
        expect(outcome.eligibleDishIds).toContain(outcome.dishId);
        if (filters.favoritesOnly) expect(dish.favorite).toBe(true);
        if (filters.maxDurationMinutes !== undefined) {
          expect(dish.durationMinutes!).toBeLessThanOrEqual(filters.maxDurationMinutes);
        }
      }
    }
  });
});

describe('selectWeighted — boundaries', () => {
  it('rand=0 picks the first positive-weight candidate', () => {
    const id = selectWeighted(['a', 'b', 'c'], { a: 1, b: 1, c: 1 }, new SequenceRandom([0]));
    expect(id).toBe('a');
  });

  it('rand→1 picks the last positive candidate', () => {
    const id = selectWeighted(['a', 'b', 'c'], { a: 1, b: 1, c: 1 }, new SequenceRandom([0.999999]));
    expect(id).toBe('c');
  });

  it('single candidate is always selected', () => {
    expect(selectWeighted(['only'], {}, new SequenceRandom([0.7]))).toBe('only');
  });

  it('ignores NaN/negative/infinite weights', () => {
    const id = selectWeighted(
      ['bad', 'good'],
      { bad: Number.NaN, good: 1 },
      new SequenceRandom([0]),
    );
    expect(id).toBe('good');
  });

  it('falls back to uniform when all weights are non-positive', () => {
    const id = selectWeighted(['a', 'b'], { a: 0, b: 0 }, new SequenceRandom([0]));
    expect(['a', 'b']).toContain(id);
  });
});
