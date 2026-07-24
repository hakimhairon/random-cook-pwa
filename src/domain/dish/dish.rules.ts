import type { Dish, Ingredient, RecipeStep } from './dish.entity';
import { normalizePositions } from '../shared/utils';

/** A complete recipe has at least one valid ingredient and one valid step. */
export function isCompleteRecipe(dish: Pick<Dish, 'ingredients' | 'steps'>): boolean {
  const hasIngredient = dish.ingredients.some((i) => i.name.trim().length > 0);
  const hasStep = dish.steps.some((s) => s.instruction.trim().length > 0);
  return hasIngredient && hasStep;
}

/** Whether a dish currently has an active cooldown at the given instant. */
export function isInCooldown(dish: Pick<Dish, 'cooldownUntil'>, now: Date): boolean {
  if (!dish.cooldownUntil) return false;
  return new Date(dish.cooldownUntil).getTime() > now.getTime();
}

/** Normalize ingredient and step positions to contiguous zero-based integers. */
export function normalizeDishOrder<
  T extends { ingredients: Ingredient[]; steps: RecipeStep[] },
>(dish: T): T {
  return {
    ...dish,
    ingredients: normalizePositions(dish.ingredients),
    steps: normalizePositions(dish.steps),
  };
}
