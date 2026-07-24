import type { Dish } from '../dish/dish.entity';
import type { DrawWeightPolicy } from './draw.entity';

export interface WeightContext {
  policy: DrawWeightPolicy;
  /** Dish ids that have ever been completed (for never-cooked bonus). */
  cookedDishIds: Set<string>;
  /** Dishes already shown in the current reroll chain (penalty applies). */
  rerollSeenDishIds?: Set<string>;
}

/**
 * Positive weight per dish.
 * base 1.0 · favorite ×policy.favoriteMultiplier · never-cooked ×policy.neverCookedMultiplier
 * · reroll-seen ×policy.rerollPenaltyFloor (penalty, never removes candidate).
 */
export function calculateWeight(dish: Dish, ctx: WeightContext): number {
  let weight = 1.0;
  if (dish.favorite) weight *= ctx.policy.favoriteMultiplier;
  if (!ctx.cookedDishIds.has(dish.id)) weight *= ctx.policy.neverCookedMultiplier;
  if (ctx.rerollSeenDishIds?.has(dish.id)) weight *= ctx.policy.rerollPenaltyFloor;

  // Guard against invalid weights; fall back to a small positive value.
  if (!Number.isFinite(weight) || weight <= 0) return 0.0001;
  return weight;
}

export function calculateWeights(
  dishes: Dish[],
  ctx: WeightContext,
): Record<string, number> {
  const weights: Record<string, number> = {};
  for (const dish of dishes) {
    weights[dish.id] = calculateWeight(dish, ctx);
  }
  return weights;
}
