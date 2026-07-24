import type { Dish } from '../dish/dish.entity';
import type { RandomSource } from '../shared/ports';
import type {
  DrawFilters,
  DrawWeightPolicy,
  DrawOutcome,
  RelaxedRule,
  DrawRelaxation,
} from './draw.entity';
import { buildStages, computeFailureCounts, type DrawContext } from './eligibility';
import { calculateWeights } from './weights';
import { selectWeighted } from './select-weighted';
import { buildReasons } from './reasons';

export interface DrawPipelineInput {
  dishes: Dish[];
  filters: DrawFilters;
  policy: DrawWeightPolicy;
  now: Date;
  /** Completed dish ids most-recent-first. */
  recentCompletions: string[];
  /** All dish ids ever completed (never-cooked bonus). */
  cookedDishIds: Set<string>;
  lastAcceptedDishId?: string;
  /** Dishes already shown in the current reroll chain. */
  rerollSeenDishIds?: Set<string>;
}

/**
 * Pure draw. Selection is deterministic under the injected RandomSource and
 * never depends on presentation. Returns a structured outcome (never throws
 * for a valid empty pool).
 */
export function runDrawPipeline(
  input: DrawPipelineInput,
  random: RandomSource,
): DrawOutcome {
  const ctx: DrawContext = {
    dishes: input.dishes,
    filters: input.filters,
    now: input.now,
    recentCompletions: input.recentCompletions,
    ...(input.lastAcceptedDishId !== undefined
      ? { lastAcceptedDishId: input.lastAcceptedDishId }
      : {}),
  };

  const stages = buildStages(ctx);
  const relaxedRules: RelaxedRule[] = [];

  if (stages.immediateRepeatRelaxed) {
    relaxedRules.push({
      code: 'immediate-repeat',
      explanation: 'This was your last dish, but it is the only option that matches.',
    });
  }

  // Empty after explicit filters + cooldown: no random selection.
  if (stages.afterImmediateRepeat.length === 0) {
    return buildEmptyOutcome(input, ctx);
  }

  // Recent-history exclusion with safe fallback.
  const window = Math.max(0, input.policy.recentHistoryWindow);
  const recentSet = new Set(input.recentCompletions.slice(0, window));
  let pool = stages.afterImmediateRepeat;
  if (window > 0 && input.filters.excludeRecentlyCooked) {
    const withoutRecent = pool.filter((d) => !recentSet.has(d.id));
    if (withoutRecent.length > 0) {
      pool = withoutRecent;
    } else {
      // Restore least-recently-cooked candidate set and explain the relaxation.
      pool = restoreLeastRecent(stages.afterImmediateRepeat, input.recentCompletions);
      relaxedRules.push({
        code: 'recent-history',
        explanation: 'Recent-history avoidance was relaxed to keep choices available.',
      });
    }
  }

  const weights = calculateWeights(pool, {
    policy: input.policy,
    cookedDishIds: input.cookedDishIds,
    ...(input.rerollSeenDishIds !== undefined
      ? { rerollSeenDishIds: input.rerollSeenDishIds }
      : {}),
  });

  const eligibleDishIds = pool.map((d) => d.id);
  const selectedId = selectWeighted(eligibleDishIds, weights, random);

  if (selectedId === undefined) {
    return buildEmptyOutcome(input, ctx);
  }

  const selected = pool.find((d) => d.id === selectedId);
  const reasons = selected
    ? buildReasons(selected, input.filters, input.cookedDishIds)
    : [];

  return {
    kind: 'selected',
    dishId: selectedId,
    eligibleDishIds,
    weights,
    reasons,
    relaxedRules,
  };
}

/** Keep only the least-recently-cooked dishes (those furthest down history / never cooked). */
function restoreLeastRecent(pool: Dish[], recentCompletions: string[]): Dish[] {
  // Rank by most recent completion index; never-cooked = Infinity (least recent).
  const rank = (id: string): number => {
    const idx = recentCompletions.indexOf(id);
    return idx === -1 ? Number.POSITIVE_INFINITY : idx;
  };
  const maxRank = Math.max(...pool.map((d) => rank(d.id)));
  return pool.filter((d) => rank(d.id) === maxRank);
}

function buildEmptyOutcome(input: DrawPipelineInput, ctx: DrawContext): DrawOutcome {
  const failureCounts = computeFailureCounts(ctx);
  const suggestedRelaxations: DrawRelaxation[] = [];

  if (input.filters.excludeRecentlyCooked) {
    suggestedRelaxations.push({
      code: 'includeRecent',
      label: 'Include recently cooked dishes',
    });
  }
  const zeroMatch = failureCounts.filter((c) => c.matchingCount === 0);
  for (const c of zeroMatch) {
    suggestedRelaxations.push({ code: c.code, label: `Relax: ${c.label}` });
  }
  if (input.filters.maxDurationMinutes !== undefined) {
    suggestedRelaxations.push({
      code: 'raiseDuration',
      label: 'Raise the maximum duration',
    });
  }
  suggestedRelaxations.push({ code: 'clearAll', label: 'Clear all filters' });

  return { kind: 'empty', failureCounts, suggestedRelaxations };
}
