export interface QuestGenInput {
  activeDishCount: number;
  distinctCuisineTagCount: number;
  hasQuickDish: boolean;
  hasIncompleteDish: boolean;
}

export interface QuestTemplate {
  code: string;
  cadence: 'daily' | 'weekly';
  title: string;
  description: string;
  target: number;
  rewardXp: number;
  rewardCoins: number;
  eligible: (i: QuestGenInput) => boolean;
}

export const DAILY_QUESTS: readonly QuestTemplate[] = [
  {
    code: 'TRUST_THE_DRAW',
    cadence: 'daily',
    title: 'Trust the Draw',
    description: 'Accept and complete the first accepted draw of the day.',
    target: 1,
    rewardXp: 20,
    rewardCoins: 5,
    eligible: (i) => i.activeDishCount >= 3,
  },
  {
    code: 'TRY_SOMETHING_DIFFERENT',
    cadence: 'daily',
    title: 'Try Something Different',
    description: 'Complete a dish outside your most-cooked category.',
    target: 1,
    rewardXp: 20,
    rewardCoins: 5,
    eligible: (i) => i.activeDishCount >= 5 && i.distinctCuisineTagCount >= 2,
  },
  {
    code: 'QUICK_WIN',
    cadence: 'daily',
    title: 'Quick Win',
    description: 'Complete a dish that is ready in 30 minutes or less.',
    target: 1,
    rewardXp: 20,
    rewardCoins: 5,
    eligible: (i) => i.hasQuickDish,
  },
  {
    code: 'RECIPE_KEEPER',
    cadence: 'daily',
    title: 'Recipe Keeper',
    description: 'Add an ingredient and a step to complete a dish.',
    target: 1,
    rewardXp: 20,
    rewardCoins: 5,
    eligible: (i) => i.hasIncompleteDish,
  },
];

export const DAILY_FALLBACK: QuestTemplate = {
  code: 'COMPLETE_ANY',
  cadence: 'daily',
  title: 'Cook Anything',
  description: 'Complete any cooking quest today.',
  target: 1,
  rewardXp: 20,
  rewardCoins: 5,
  eligible: () => true,
};

export const WEEKLY_QUESTS: readonly QuestTemplate[] = [
  {
    code: 'WEEK_COOK_3',
    cadence: 'weekly',
    title: 'Three-Course Week',
    description: 'Complete three cooking quests this week.',
    target: 3,
    rewardXp: 75,
    rewardCoins: 20,
    eligible: (i) => i.activeDishCount >= 1,
  },
  {
    code: 'WEEK_UNIQUE_2',
    cadence: 'weekly',
    title: 'Two New Tastes',
    description: 'Cook two unique dishes this week.',
    target: 2,
    rewardXp: 75,
    rewardCoins: 20,
    eligible: (i) => i.activeDishCount >= 2,
  },
];

export const WEEKLY_FALLBACK: QuestTemplate = {
  code: 'WEEK_COOK_ANY',
  cadence: 'weekly',
  title: 'Weekly Cook',
  description: 'Complete a cooking quest this week.',
  target: 1,
  rewardXp: 75,
  rewardCoins: 20,
  eligible: () => true,
};

/** Deterministic index derived from a period key, for stable daily selection. */
function stableIndex(periodKey: string, length: number): number {
  if (length <= 0) return 0;
  let hash = 0;
  for (let i = 0; i < periodKey.length; i++) {
    hash = (hash * 31 + periodKey.charCodeAt(i)) >>> 0;
  }
  return hash % length;
}

/** Choose the daily quest for a period, only from achievable templates. */
export function generateDailyQuest(
  periodKey: string,
  input: QuestGenInput,
): QuestTemplate {
  const achievable = DAILY_QUESTS.filter((q) => q.eligible(input));
  if (achievable.length === 0) return DAILY_FALLBACK;
  return achievable[stableIndex(periodKey, achievable.length)]!;
}

/** Choose the weekly quest for a period, only from achievable templates. */
export function generateWeeklyQuest(
  periodKey: string,
  input: QuestGenInput,
): QuestTemplate {
  const achievable = WEEKLY_QUESTS.filter((q) => q.eligible(input));
  if (achievable.length === 0) return WEEKLY_FALLBACK;
  return achievable[stableIndex(periodKey, achievable.length)]!;
}
