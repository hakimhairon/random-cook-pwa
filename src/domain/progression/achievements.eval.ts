export interface AchievementStats {
  completedDraws: number;
  completedSessions: number;
  activeDishCount: number;
  uniqueDishesCompleted: number;
  currentStreakDays: number;
  distinctCuisinesCompleted: number;
  quickDishesCompleted: number; // dishes marked <= 30 min
  ratedSessions: number;
}

/** Threshold predicate per achievement code. Order matters for display only. */
const RULES: { code: string; test: (s: AchievementStats) => boolean }[] = [
  { code: 'FIRST_DRAW', test: (s) => s.completedDraws >= 1 },
  { code: 'FIRST_COOK', test: (s) => s.completedSessions >= 1 },
  { code: 'COOKBOOK_5', test: (s) => s.activeDishCount >= 5 },
  { code: 'FIRST_NEW_DISH', test: (s) => s.uniqueDishesCompleted >= 1 },
  { code: 'STREAK_3', test: (s) => s.currentStreakDays >= 3 },
  { code: 'UNIQUE_10', test: (s) => s.uniqueDishesCompleted >= 10 },
  { code: 'CUISINE_5', test: (s) => s.distinctCuisinesCompleted >= 5 },
  { code: 'QUICK_5', test: (s) => s.quickDishesCompleted >= 5 },
  { code: 'STREAK_7', test: (s) => s.currentStreakDays >= 7 },
  { code: 'COOK_25', test: (s) => s.completedSessions >= 25 },
  { code: 'UNIQUE_25', test: (s) => s.uniqueDishesCompleted >= 25 },
  { code: 'COOK_100', test: (s) => s.completedSessions >= 100 },
  { code: 'STREAK_30', test: (s) => s.currentStreakDays >= 30 },
  { code: 'RATING_25', test: (s) => s.ratedSessions >= 25 },
];

/** Return achievement codes whose thresholds are met by the given stats. */
export function evaluateAchievements(stats: AchievementStats): string[] {
  return RULES.filter((r) => r.test(stats)).map((r) => r.code);
}

/** Return newly-earned codes (met and not already unlocked). */
export function newlyEarnedAchievements(
  stats: AchievementStats,
  alreadyUnlocked: ReadonlySet<string>,
): string[] {
  return evaluateAchievements(stats).filter((code) => !alreadyUnlocked.has(code));
}
