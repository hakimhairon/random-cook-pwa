import { describe, it, expect } from 'vitest';
import { calculateWeight } from '@domain/draw/weights';
import { DEFAULT_DRAW_POLICY } from '@domain/draw/draw.entity';
import { makeDish } from '@test/factories';

describe('calculateWeight', () => {
  const cooked = new Set<string>(['cooked']);

  it('base weight is 1.0 for a cooked, non-favorite dish', () => {
    const w = calculateWeight(makeDish({ id: 'cooked' }), {
      policy: DEFAULT_DRAW_POLICY,
      cookedDishIds: cooked,
    });
    expect(w).toBeCloseTo(1.0);
  });

  it('favorite applies ×1.25', () => {
    const w = calculateWeight(makeDish({ id: 'cooked', favorite: true }), {
      policy: DEFAULT_DRAW_POLICY,
      cookedDishIds: cooked,
    });
    expect(w).toBeCloseTo(1.25);
  });

  it('never-cooked applies ×1.20', () => {
    const w = calculateWeight(makeDish({ id: 'fresh' }), {
      policy: DEFAULT_DRAW_POLICY,
      cookedDishIds: cooked,
    });
    expect(w).toBeCloseTo(1.2);
  });

  it('reroll-seen applies the penalty floor', () => {
    const w = calculateWeight(makeDish({ id: 'cooked' }), {
      policy: DEFAULT_DRAW_POLICY,
      cookedDishIds: cooked,
      rerollSeenDishIds: new Set(['cooked']),
    });
    expect(w).toBeCloseTo(0.6);
  });

  it('combined favorite + never-cooked multiply', () => {
    const w = calculateWeight(makeDish({ id: 'fresh', favorite: true }), {
      policy: DEFAULT_DRAW_POLICY,
      cookedDishIds: cooked,
    });
    expect(w).toBeCloseTo(1.25 * 1.2);
  });
});
