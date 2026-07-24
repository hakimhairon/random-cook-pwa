import type { Dish } from '../dish/dish.entity';
import type { DrawFilters, FilterFailureCount } from './draw.entity';
import { isInCooldown } from '../dish/dish.rules';
import { normalizeForMatch } from '../shared/utils';

export interface DrawContext {
  dishes: Dish[];
  filters: DrawFilters;
  now: Date;
  /** Completed dish ids, most-recent-first. */
  recentCompletions: string[];
  /** The last accepted dish id (immediate-repeat avoidance). */
  lastAcceptedDishId?: string;
}

function isActive(dish: Dish): boolean {
  return dish.status === 'active';
}

function matchesMealTypes(dish: Dish, filters: DrawFilters): boolean {
  if (filters.mealTypes.length === 0) return true;
  return dish.mealTypes.some((m) => filters.mealTypes.includes(m));
}

function matchesDifficulty(dish: Dish, filters: DrawFilters): boolean {
  if (filters.difficulties.length === 0) return true;
  return dish.difficulty !== undefined && filters.difficulties.includes(dish.difficulty);
}

function matchesCuisine(dish: Dish, filters: DrawFilters): boolean {
  if (filters.cuisines.length === 0) return true;
  if (!dish.cuisine) return false;
  const norm = normalizeForMatch(dish.cuisine);
  return filters.cuisines.some((c) => normalizeForMatch(c) === norm);
}

function matchesDietary(dish: Dish, filters: DrawFilters): boolean {
  if (filters.dietaryLabels.length === 0) return true;
  const labels = dish.dietaryLabels.map(normalizeForMatch);
  return filters.dietaryLabels.some((l) => labels.includes(normalizeForMatch(l)));
}

function matchesTags(dish: Dish, filters: DrawFilters): boolean {
  if (filters.tags.length === 0) return true;
  const tags = dish.tags.map(normalizeForMatch);
  return filters.tags.some((t) => tags.includes(normalizeForMatch(t)));
}

function matchesFavorite(dish: Dish, filters: DrawFilters): boolean {
  return !filters.favoritesOnly || dish.favorite;
}

/** MVP: dishes with unknown duration are excluded from a max-duration filter. */
function matchesMaxDuration(dish: Dish, filters: DrawFilters): boolean {
  if (filters.maxDurationMinutes === undefined) return true;
  if (dish.durationMinutes === undefined) return false;
  return dish.durationMinutes <= filters.maxDurationMinutes;
}

export function matchesExplicitFilters(dish: Dish, filters: DrawFilters): boolean {
  return (
    matchesMealTypes(dish, filters) &&
    matchesDifficulty(dish, filters) &&
    matchesCuisine(dish, filters) &&
    matchesDietary(dish, filters) &&
    matchesTags(dish, filters) &&
    matchesFavorite(dish, filters) &&
    matchesMaxDuration(dish, filters)
  );
}

export interface EligibilityStages {
  active: Dish[];
  afterFilters: Dish[];
  afterCooldown: Dish[];
  afterImmediateRepeat: Dish[];
  immediateRepeatRelaxed: boolean;
}

/** Build the pool through active → filters → cooldown → immediate-repeat. */
export function buildStages(ctx: DrawContext): EligibilityStages {
  const active = ctx.dishes.filter(isActive);
  const afterFilters = active.filter((d) => matchesExplicitFilters(d, ctx.filters));
  const afterCooldown = afterFilters.filter((d) => !isInCooldown(d, ctx.now));

  let afterImmediateRepeat = afterCooldown;
  let immediateRepeatRelaxed = false;
  if (ctx.lastAcceptedDishId) {
    const withoutLast = afterCooldown.filter((d) => d.id !== ctx.lastAcceptedDishId);
    if (withoutLast.length > 0) {
      afterImmediateRepeat = withoutLast;
    } else {
      // Only one eligible dish and it is the last accepted: keep it (no alternative).
      immediateRepeatRelaxed = afterCooldown.length > 0;
    }
  }

  return {
    active,
    afterFilters,
    afterCooldown,
    afterImmediateRepeat,
    immediateRepeatRelaxed,
  };
}

/** Per-constraint matching counts (from active dishes) for empty-pool explanation. */
export function computeFailureCounts(ctx: DrawContext): FilterFailureCount[] {
  const active = ctx.dishes.filter(isActive);
  const f = ctx.filters;
  const counts: FilterFailureCount[] = [];

  if (f.mealTypes.length > 0) {
    counts.push({
      code: 'mealTypes',
      label: `Meal type: ${f.mealTypes.join(', ')}`,
      matchingCount: active.filter((d) => matchesMealTypes(d, f)).length,
    });
  }
  if (f.maxDurationMinutes !== undefined) {
    counts.push({
      code: 'maxDuration',
      label: `Ready in ${f.maxDurationMinutes} min or less`,
      matchingCount: active.filter((d) => matchesMaxDuration(d, f)).length,
    });
  }
  if (f.difficulties.length > 0) {
    counts.push({
      code: 'difficulties',
      label: `Difficulty: ${f.difficulties.join(', ')}`,
      matchingCount: active.filter((d) => matchesDifficulty(d, f)).length,
    });
  }
  if (f.cuisines.length > 0) {
    counts.push({
      code: 'cuisines',
      label: `Cuisine: ${f.cuisines.join(', ')}`,
      matchingCount: active.filter((d) => matchesCuisine(d, f)).length,
    });
  }
  if (f.dietaryLabels.length > 0) {
    counts.push({
      code: 'dietaryLabels',
      label: `Labels: ${f.dietaryLabels.join(', ')}`,
      matchingCount: active.filter((d) => matchesDietary(d, f)).length,
    });
  }
  if (f.tags.length > 0) {
    counts.push({
      code: 'tags',
      label: `Tags: ${f.tags.join(', ')}`,
      matchingCount: active.filter((d) => matchesTags(d, f)).length,
    });
  }
  if (f.favoritesOnly) {
    counts.push({
      code: 'favoritesOnly',
      label: 'Favorites only',
      matchingCount: active.filter((d) => d.favorite).length,
    });
  }
  return counts;
}
