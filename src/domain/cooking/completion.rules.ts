import type { ProgressEventType } from '../progression/progression.entity';
import type { CookingSession } from './cooking.entity';
import { XP, COINS, VARIETY_WINDOW } from '../progression/reward-policy';
import { sourceKeys } from '../progression/source-key';

export interface RewardEventDescriptor {
  type: ProgressEventType;
  sourceKey: string;
  xpDelta: number;
  coinDelta: number;
  metadata: Record<string, string | number | boolean | null>;
}

export interface CompletionContext {
  /** Dish ids completed before this session (unique-first detection). */
  previouslyCookedDishIds: ReadonlySet<string>;
  /** Completed dish ids most-recent-first, before this session (variety window). */
  recentCompletionDishIds: readonly string[];
}

/**
 * Pure list of reward events for completing a session. The application layer
 * assigns ids/timestamps/date keys and writes them transactionally with dedupe.
 */
export function planCompletionRewards(
  session: CookingSession,
  ctx: CompletionContext,
): RewardEventDescriptor[] {
  const events: RewardEventDescriptor[] = [];
  const dishId = session.sourceDishId;

  events.push({
    type: 'cooking_completed',
    sourceKey: sourceKeys.cookingCompleted(session.id),
    xpDelta: XP.cookingCompleted,
    coinDelta: COINS.cookingCompleted,
    metadata: { sessionId: session.id },
  });

  const isFirstTime = !ctx.previouslyCookedDishIds.has(dishId);
  if (isFirstTime) {
    events.push({
      type: 'unique_dish_completed',
      sourceKey: sourceKeys.uniqueDish(session.id),
      xpDelta: XP.firstTimeDish,
      coinDelta: COINS.firstTimeDish,
      metadata: { sessionId: session.id, dishId },
    });
  }

  const inRecentWindow = ctx.recentCompletionDishIds
    .slice(0, VARIETY_WINDOW)
    .includes(dishId);
  if (!isFirstTime && !inRecentWindow) {
    events.push({
      type: 'variety_bonus',
      sourceKey: sourceKeys.varietyBonus(session.id),
      xpDelta: XP.varietyBonus,
      coinDelta: 0,
      metadata: { sessionId: session.id },
    });
  }

  return events;
}

/** Reflection reward, awarded at most once per session. */
export function planReflectionReward(session: CookingSession): RewardEventDescriptor {
  return {
    type: 'completion_reflection_added',
    sourceKey: sourceKeys.reflection(session.id),
    xpDelta: XP.reflection,
    coinDelta: 0,
    metadata: { sessionId: session.id },
  };
}
