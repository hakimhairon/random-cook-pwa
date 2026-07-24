import type { Dish } from '../dish/dish.entity';
import type { DrawFilters, DrawReason } from './draw.entity';

const MEAL_LABELS: Record<string, string> = {
  breakfast: 'Breakfast',
  lunch: 'Lunch',
  dinner: 'Dinner',
  snack: 'Snack',
  dessert: 'Dessert',
  other: 'Other',
};

/** Build human-readable eligibility reasons for a selected dish. */
export function buildReasons(
  dish: Dish,
  filters: DrawFilters,
  cookedDishIds: Set<string>,
): DrawReason[] {
  const reasons: DrawReason[] = [];

  for (const meal of filters.mealTypes) {
    if (dish.mealTypes.includes(meal)) {
      reasons.push({ code: `meal:${meal}`, label: `Matches ${MEAL_LABELS[meal] ?? meal}` });
    }
  }
  if (filters.maxDurationMinutes !== undefined && dish.durationMinutes !== undefined) {
    reasons.push({
      code: 'maxDuration',
      label: `Ready in ${filters.maxDurationMinutes} min or less`,
    });
  }
  if (filters.difficulties.length > 0 && dish.difficulty) {
    reasons.push({ code: `difficulty:${dish.difficulty}`, label: `Difficulty: ${dish.difficulty}` });
  }
  if (filters.cuisines.length > 0 && dish.cuisine) {
    reasons.push({ code: `cuisine:${dish.cuisine}`, label: `From ${dish.cuisine} dishes` });
  }
  if (dish.favorite) {
    reasons.push({ code: 'favorite', label: 'Marked as a Favorite' });
  }
  if (!cookedDishIds.has(dish.id)) {
    reasons.push({ code: 'never-cooked', label: 'Never cooked before' });
  } else {
    reasons.push({ code: 'not-recent', label: 'Not cooked recently' });
  }
  return reasons;
}
