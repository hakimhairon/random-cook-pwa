import type { StreakState } from './progression.entity';
import type { LocalDateKey } from '../shared/types';
import { daysBetweenDateKeys } from '../shared/utils';

export const MAX_REST_DAY_TOKENS = 2;
export const SESSIONS_PER_TOKEN = 7;

export interface StreakUpdate {
  state: StreakState;
  tokenUsed: boolean;
  tokenEarned: boolean;
  streakDayCounted: boolean;
}

export function initialStreak(now: string): StreakState {
  return {
    currentDays: 0,
    bestDays: 0,
    restDayTokens: 0,
    totalCompletedSessionsAtLastToken: 0,
    updatedAt: now,
  };
}

/**
 * Update streak for a completion on `completionDate`.
 * Forgiving: missing one day consumes a Rest Day Token if present. Never
 * subtracts rewards. Clock-moved-backward or same-day never double-counts.
 */
export function updateStreak(
  prev: StreakState,
  completionDate: LocalDateKey,
  totalCompletedSessions: number,
  now: string,
): StreakUpdate {
  let tokenUsed = false;
  let streakDayCounted = false;
  const state: StreakState = { ...prev, updatedAt: now };

  if (!prev.lastCompletionDate) {
    state.currentDays = 1;
    state.lastCompletionDate = completionDate;
    streakDayCounted = true;
  } else {
    const diff = daysBetweenDateKeys(prev.lastCompletionDate, completionDate);
    if (diff <= 0) {
      // Same day or clock moved backward: keep current value; no new streak day.
      state.currentDays = prev.currentDays;
    } else if (diff === 1) {
      state.currentDays = prev.currentDays + 1;
      state.lastCompletionDate = completionDate;
      streakDayCounted = true;
    } else if (diff === 2 && prev.restDayTokens > 0) {
      // Bridge exactly one missed day with a token.
      state.restDayTokens = prev.restDayTokens - 1;
      state.currentDays = prev.currentDays + 1;
      state.lastCompletionDate = completionDate;
      tokenUsed = true;
      streakDayCounted = true;
    } else {
      // Gap too large / no token: start a new streak at 1.
      state.currentDays = 1;
      state.lastCompletionDate = completionDate;
      streakDayCounted = true;
    }
  }

  state.bestDays = Math.max(prev.bestDays, state.currentDays);

  // Earn a token after every 7 total completed sessions, capped.
  let tokenEarned = false;
  const eligibleTokens = Math.floor(totalCompletedSessions / SESSIONS_PER_TOKEN);
  const alreadyGranted = Math.floor(
    prev.totalCompletedSessionsAtLastToken / SESSIONS_PER_TOKEN,
  );
  if (
    eligibleTokens > alreadyGranted &&
    state.restDayTokens < MAX_REST_DAY_TOKENS
  ) {
    state.restDayTokens = Math.min(MAX_REST_DAY_TOKENS, state.restDayTokens + 1);
    state.totalCompletedSessionsAtLastToken = totalCompletedSessions;
    tokenEarned = true;
  } else if (eligibleTokens > alreadyGranted) {
    // Reached cap: record the milestone so we do not re-grant later.
    state.totalCompletedSessionsAtLastToken = totalCompletedSessions;
  }

  return { state, tokenUsed, tokenEarned, streakDayCounted };
}
