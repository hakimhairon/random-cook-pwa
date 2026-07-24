import type { AppContext } from '../container';
import type { ProgressEvent, ProgressEventType, StreakState } from '@domain/progression/progression.entity';
import type { CookingSession } from '@domain/cooking/cooking.entity';
import { levelFromXp, type LevelInfo } from '@domain/progression/xp-table';
import { type AchievementStats } from '@domain/progression/achievements.eval';
import { QUICK_DISH_MAX_MINUTES } from '@domain/progression/reward-policy';
import { initialStreak } from '@domain/progression/streak';

export interface ProgressState {
  totalXp: number;
  totalCoins: number;
  level: LevelInfo;
}

/** Baseline XP is honored by starting the sum at the most recent reset event. */
export function totalsFromEvents(events: ProgressEvent[]): { xp: number; coins: number } {
  const sorted = [...events].sort((a, b) => a.createdAt.localeCompare(b.createdAt));
  let xp = 0;
  let coins = 0;
  for (const e of sorted) {
    if (e.type === 'progression_reset') {
      xp = 0;
      coins = 0;
      continue;
    }
    xp += e.xpDelta;
    coins += e.coinDelta;
  }
  return { xp: Math.max(0, xp), coins: Math.max(0, coins) };
}

export async function getProgressState(ctx: AppContext): Promise<ProgressState> {
  const events = await ctx.repos.progress.listEvents();
  const { xp, coins } = totalsFromEvents(events);
  return { totalXp: xp, totalCoins: coins, level: levelFromXp(xp) };
}

export interface ProgressEventInput {
  type: ProgressEventType;
  sourceKey: string;
  xpDelta: number;
  coinDelta: number;
  metadata?: Record<string, string | number | boolean | null>;
}

/** Build a persistable ProgressEvent (application assigns id/timestamps/keys). */
export function buildProgressEvent(ctx: AppContext, input: ProgressEventInput): ProgressEvent {
  return {
    id: ctx.ids.create(),
    type: input.type,
    sourceKey: input.sourceKey,
    xpDelta: input.xpDelta,
    coinDelta: input.coinDelta,
    localDateKey: ctx.clock.localDate(),
    isoWeekKey: ctx.clock.localIsoWeek(),
    metadata: input.metadata ?? {},
    createdAt: ctx.clock.nowIso(),
  };
}

/** Append a reward event idempotently. Returns 'created' or 'duplicate'. */
export async function recordProgress(
  ctx: AppContext,
  input: ProgressEventInput,
): Promise<'created' | 'duplicate'> {
  return ctx.repos.progress.append(buildProgressEvent(ctx, input));
}

export async function getStreak(ctx: AppContext): Promise<StreakState> {
  const s = await ctx.repos.streak.get();
  return s ?? initialStreak(ctx.clock.nowIso());
}

/** Compute achievement stats from persisted data (incoming = optional in-flight streak). */
export async function computeAchievementStats(
  ctx: AppContext,
  currentStreakDays: number,
): Promise<AchievementStats> {
  const completed = await ctx.repos.sessions.listCompleted();
  const draws = await ctx.repos.draws.recent(10000);
  const activeDishCount = await ctx.repos.dishes.countActive();

  const uniqueDishes = new Set(completed.map((s) => s.sourceDishId));
  const cuisines = new Set<string>();
  for (const s of completed) {
    if (s.dish.cuisine) cuisines.add(s.dish.cuisine.trim().toLowerCase());
    for (const t of s.dish.tags) cuisines.add(t.trim().toLowerCase());
  }
  const quick = completed.filter(
    (s) => s.dish.durationMinutes !== undefined && s.dish.durationMinutes <= QUICK_DISH_MAX_MINUTES,
  ).length;
  const rated = completed.filter((s) => s.rating !== undefined).length;

  return {
    completedDraws: draws.filter((d) => d.action === 'accepted').length,
    completedSessions: completed.length,
    activeDishCount,
    uniqueDishesCompleted: uniqueDishes.size,
    currentStreakDays,
    distinctCuisinesCompleted: cuisines.size,
    quickDishesCompleted: quick,
    ratedSessions: rated,
  };
}

/** Dishes completed before a given session id (for unique/variety detection). */
export function priorCompletionData(
  completedSessions: CookingSession[],
  excludeSessionId: string,
): { previouslyCookedDishIds: Set<string>; recentCompletionDishIds: string[] } {
  const prior = completedSessions
    .filter((s) => s.id !== excludeSessionId)
    .sort((a, b) => (b.completedAt ?? '').localeCompare(a.completedAt ?? ''));
  return {
    previouslyCookedDishIds: new Set(prior.map((s) => s.sourceDishId)),
    recentCompletionDishIds: prior.map((s) => s.sourceDishId),
  };
}
