/** XP and coin reward amounts (see GAMIFICATION-SYSTEM §4-5). */
export const XP = {
  onboarding: 25,
  firstCompleteDish: 30,
  anotherCompleteDish: 10,
  questAccepted: 5,
  cookingCompleted: 50,
  firstTimeDish: 25,
  varietyBonus: 10,
  reflection: 5,
  dailyQuest: 20,
  weeklyQuest: 75,
} as const;

export const COINS = {
  cookingCompleted: 10,
  firstTimeDish: 5,
  dailyQuest: 5,
  weeklyQuest: 20,
} as const;

/** Daily caps (see §4.1). */
export const DAILY_CAP = {
  anotherCompleteDish: 100,
  questAccepted: 15,
} as const;

/** A dish is "quick" when its duration is known and <= this many minutes. */
export const QUICK_DISH_MAX_MINUTES = 30;

/** Variety bonus applies when the dish was not used in the last N completions. */
export const VARIETY_WINDOW = 10;
