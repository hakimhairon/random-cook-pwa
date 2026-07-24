import type { AppContext } from '../container';
import type { GeneratedQuest } from '@domain/progression/progression.entity';
import {
  generateDailyQuest,
  generateWeeklyQuest,
  type QuestGenInput,
} from '@domain/progression/quest.defs';
import { isCompleteRecipe } from '@domain/dish/dish.rules';
import { QUICK_DISH_MAX_MINUTES } from '@domain/progression/reward-policy';
import { sourceKeys } from '@domain/progression/source-key';
import { buildProgressEvent, type ProgressEventInput } from './progression';
import type { AchievementStats } from '@domain/progression/achievements.eval';

async function questGenInput(ctx: AppContext): Promise<QuestGenInput> {
  const dishes = await ctx.repos.dishes.list();
  const cuisineTags = new Set<string>();
  let hasQuick = false;
  let hasIncomplete = false;
  for (const d of dishes) {
    if (d.cuisine) cuisineTags.add(d.cuisine.trim().toLowerCase());
    for (const t of d.tags) cuisineTags.add(t.trim().toLowerCase());
    if (d.durationMinutes !== undefined && d.durationMinutes <= QUICK_DISH_MAX_MINUTES) hasQuick = true;
    if (!isCompleteRecipe(d)) hasIncomplete = true;
  }
  return {
    activeDishCount: dishes.length,
    distinctCuisineTagCount: cuisineTags.size,
    hasQuickDish: hasQuick,
    hasIncompleteDish: hasIncomplete,
  };
}

/** Ensure today's daily and this week's weekly quest exist (achievable-only). */
export async function ensureQuests(ctx: AppContext): Promise<GeneratedQuest[]> {
  const input = await questGenInput(ctx);
  const dateKey = ctx.clock.localDate();
  const weekKey = ctx.clock.localIsoWeek();
  const now = ctx.clock.nowIso();

  const daily = generateDailyQuest(dateKey, input);
  const weekly = generateWeeklyQuest(weekKey, input);

  const result: GeneratedQuest[] = [];
  for (const [periodKey, tpl] of [
    [dateKey, daily] as const,
    [weekKey, weekly] as const,
  ]) {
    const existing = await ctx.repos.quests.get(periodKey, tpl.code);
    if (existing) {
      result.push(existing);
      continue;
    }
    const quest: GeneratedQuest = {
      id: ctx.ids.create(),
      code: tpl.code,
      cadence: tpl.cadence,
      periodKey,
      target: tpl.target,
      progress: 0,
      status: 'active',
      rewardXp: tpl.rewardXp,
      rewardCoins: tpl.rewardCoins,
      generatedAt: now,
    };
    await ctx.repos.quests.put(quest);
    result.push(quest);
  }
  return result;
}

export interface QuestCompletionReward {
  eventIds: string[];
  xp: number;
  coins: number;
}

/**
 * Advance active daily/weekly quests by one cooking completion. Rewards are
 * idempotent by stable period+code source keys. (Runs in the completion txn.)
 */
export async function advanceQuestsForCompletion(
  ctx: AppContext,
  _stats: AchievementStats,
): Promise<QuestCompletionReward> {
  const dateKey = ctx.clock.localDate();
  const weekKey = ctx.clock.localIsoWeek();
  const reward: QuestCompletionReward = { eventIds: [], xp: 0, coins: 0 };

  const quests = [
    ...(await ctx.repos.quests.listByPeriod(dateKey)),
    ...(await ctx.repos.quests.listByPeriod(weekKey)),
  ];

  for (const quest of quests) {
    if (quest.status !== 'active') continue;
    const progress = Math.min(quest.target, quest.progress + 1);
    const completedNow = progress >= quest.target;
    const updated: GeneratedQuest = {
      ...quest,
      progress,
      status: completedNow ? 'completed' : 'active',
      ...(completedNow ? { completedAt: ctx.clock.nowIso() } : {}),
    };
    await ctx.repos.quests.put(updated);

    if (completedNow) {
      const input: ProgressEventInput =
        quest.cadence === 'daily'
          ? {
              type: 'daily_quest_completed',
              sourceKey: sourceKeys.dailyQuest(quest.periodKey, quest.code),
              xpDelta: quest.rewardXp,
              coinDelta: quest.rewardCoins,
              metadata: { code: quest.code },
            }
          : {
              type: 'weekly_quest_completed',
              sourceKey: sourceKeys.weeklyQuest(quest.periodKey, quest.code),
              xpDelta: quest.rewardXp,
              coinDelta: quest.rewardCoins,
              metadata: { code: quest.code },
            };
      const ev = buildProgressEvent(ctx, input);
      if ((await ctx.repos.progress.append(ev)) === 'created') {
        reward.eventIds.push(ev.id);
        reward.xp += input.xpDelta;
        reward.coins += input.coinDelta;
      }
    }
  }
  return reward;
}
