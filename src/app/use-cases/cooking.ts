import type { AppContext } from '../container';
import type { CookingSession, RewardSummary } from '@domain/cooking/cooking.entity';
import {
  createSession,
  toggleIngredient as toggleIngredientRule,
  completeStep as completeStepRule,
  uncompleteStep as uncompleteStepRule,
  setCurrentStep as setCurrentStepRule,
  abandonSession as abandonRule,
} from '@domain/cooking/session.rules';
import { planCompletionRewards, planReflectionReward } from '@domain/cooking/completion.rules';
import { updateStreak } from '@domain/progression/streak';
import { newlyEarnedAchievements } from '@domain/progression/achievements.eval';
import { ACHIEVEMENTS_BY_CODE } from '@domain/progression/achievements.defs';
import { sourceKeys } from '@domain/progression/source-key';
import { levelFromXp } from '@domain/progression/xp-table';
import { NotFoundError, ActiveSessionConflictError } from '@domain/shared/errors';
import {
  buildProgressEvent,
  computeAchievementStats,
  getStreak,
  priorCompletionData,
  totalsFromEvents,
} from './progression';
import { advanceQuestsForCompletion } from './quests';

export async function getActiveSession(ctx: AppContext): Promise<CookingSession | undefined> {
  return ctx.repos.sessions.getActive();
}

export async function getSession(ctx: AppContext, id: string): Promise<CookingSession | undefined> {
  return ctx.repos.sessions.get(id);
}

export async function acceptQuest(
  ctx: AppContext,
  dishId: string,
  drawEventId?: string,
  options: { force?: boolean } = {},
): Promise<CookingSession> {
  const active = await ctx.repos.sessions.getActive();
  if (active && !options.force) {
    throw new ActiveSessionConflictError();
  }
  if (active && options.force) {
    await ctx.repos.sessions.put(abandonRule(active, ctx.clock.nowIso()));
  }
  const dish = await ctx.repos.dishes.get(dishId);
  if (!dish) throw new NotFoundError('Dish not found');
  const session = createSession(dish, ctx, drawEventId);
  await ctx.repos.sessions.put(session);
  return session;
}

async function mutateActive(
  ctx: AppContext,
  sessionId: string,
  fn: (s: CookingSession, now: string) => CookingSession,
): Promise<CookingSession> {
  const session = await ctx.repos.sessions.get(sessionId);
  if (!session) throw new NotFoundError('Session not found');
  if (session.status !== 'active') return session;
  const next = fn(session, ctx.clock.nowIso());
  await ctx.repos.sessions.put(next);
  return next;
}

export const toggleIngredient = (ctx: AppContext, id: string, ingredientId: string) =>
  mutateActive(ctx, id, (s, now) => toggleIngredientRule(s, ingredientId, now));

export const completeStep = (ctx: AppContext, id: string, stepId: string) =>
  mutateActive(ctx, id, (s, now) => completeStepRule(s, stepId, now));

export const uncompleteStep = (ctx: AppContext, id: string, stepId: string) =>
  mutateActive(ctx, id, (s, now) => uncompleteStepRule(s, stepId, now));

export const setCurrentStep = (ctx: AppContext, id: string, stepId: string) =>
  mutateActive(ctx, id, (s, now) => setCurrentStepRule(s, stepId, now));

export async function abandonQuest(ctx: AppContext, sessionId: string): Promise<void> {
  const session = await ctx.repos.sessions.get(sessionId);
  if (!session || session.status !== 'active') return;
  await ctx.repos.sessions.put(abandonRule(session, ctx.clock.nowIso()));
}

/**
 * Complete a cooking session. Idempotent by session id: retrying returns the
 * existing reward summary. Session state + XP ledger + streak + achievements +
 * quest progress are written in one transaction.
 */
export async function completeCooking(ctx: AppContext, sessionId: string): Promise<RewardSummary> {
  const db = ctx.repos.db;
  return db.transaction(
    'rw',
    [
      db.cookingSessions,
      db.progressEvents,
      db.achievementUnlocks,
      db.streak,
      db.dishes,
      db.drawEvents,
      db.generatedQuests,
    ],
    async () => {
      const session = await ctx.repos.sessions.get(sessionId);
      if (!session) throw new NotFoundError('Session not found');
      if (session.status === 'completed' && session.rewardSummary) {
        return session.rewardSummary;
      }
      const now = ctx.clock.nowIso();

      const completedBefore = await ctx.repos.sessions.listCompleted();
      const { previouslyCookedDishIds, recentCompletionDishIds } = priorCompletionData(
        completedBefore,
        sessionId,
      );

      const progressEventIds: string[] = [];
      let xpAwarded = 0;
      let coinsAwarded = 0;

      const descriptors = planCompletionRewards(session, {
        previouslyCookedDishIds,
        recentCompletionDishIds,
      });
      for (const d of descriptors) {
        const ev = buildProgressEvent(ctx, d);
        if ((await ctx.repos.progress.append(ev)) === 'created') {
          progressEventIds.push(ev.id);
          xpAwarded += d.xpDelta;
          coinsAwarded += d.coinDelta;
        }
      }

      // Streak update (idempotent per day via streak state, not the ledger).
      const totalCompleted = completedBefore.length + 1;
      const prevStreak = await getStreak(ctx);
      const streakUpd = updateStreak(prevStreak, ctx.clock.localDate(), totalCompleted, now);
      await ctx.repos.streak.put(streakUpd.state);

      // Mark session completed before evaluating count-based achievements.
      const completedSession: CookingSession = {
        ...session,
        status: 'completed',
        completedAt: now,
        updatedAt: now,
      };
      await ctx.repos.sessions.put(completedSession);

      // Achievements.
      const achievementCodes: string[] = [];
      const stats = await computeAchievementStats(ctx, streakUpd.state.currentDays);
      const unlocked = await ctx.repos.progress.listAchievements();
      const alreadyCodes = new Set(unlocked.map((u) => u.achievementCode));
      for (const code of newlyEarnedAchievements(stats, alreadyCodes)) {
        const def = ACHIEVEMENTS_BY_CODE[code];
        if (!def) continue;
        const ev = buildProgressEvent(ctx, {
          type: 'achievement_unlocked',
          sourceKey: sourceKeys.achievement(code),
          xpDelta: def.xpReward,
          coinDelta: def.coinReward,
          metadata: { code },
        });
        if ((await ctx.repos.progress.append(ev)) === 'created') {
          await ctx.repos.progress.unlockAchievement({
            id: ctx.ids.create(),
            achievementCode: code,
            sourceProgressEventId: ev.id,
            unlockedAt: now,
          });
          progressEventIds.push(ev.id);
          xpAwarded += def.xpReward;
          coinsAwarded += def.coinReward;
          achievementCodes.push(code);
        }
      }

      // Quests.
      const questReward = await advanceQuestsForCompletion(ctx, stats);
      for (const ev of questReward.eventIds) progressEventIds.push(ev);
      xpAwarded += questReward.xp;
      coinsAwarded += questReward.coins;

      // Resulting level from the whole ledger.
      const events = await ctx.repos.progress.listEvents();
      const totals = totalsFromEvents(events);
      const resultingLevel = levelFromXp(totals.xp).level;

      const rewardSummary: RewardSummary = {
        progressEventIds,
        xpAwarded,
        coinsAwarded,
        achievementCodes,
        resultingLevel,
      };
      await ctx.repos.sessions.put({ ...completedSession, rewardSummary });
      return rewardSummary;
    },
  );
}

/** Add/update a rating and note; reflection XP is awarded at most once. */
export async function addReflection(
  ctx: AppContext,
  sessionId: string,
  rating: 1 | 2 | 3 | 4 | 5 | undefined,
  note: string | undefined,
): Promise<void> {
  const session = await ctx.repos.sessions.get(sessionId);
  if (!session || session.status !== 'completed') throw new NotFoundError('Completed session not found');
  const next: CookingSession = {
    ...session,
    ...(rating !== undefined ? { rating } : {}),
    ...(note !== undefined ? { note } : {}),
    updatedAt: ctx.clock.nowIso(),
  };
  await ctx.repos.sessions.put(next);
  const desc = planReflectionReward(session);
  await ctx.repos.progress.append(buildProgressEvent(ctx, desc));
}
