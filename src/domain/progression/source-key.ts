/** Stable, unique source keys encoding reward idempotency. */
export const sourceKeys = {
  onboarding: (profileId: string) => `onboarding:${profileId}`,
  dishCreated: (dishId: string) => `dish-created:${dishId}`,
  questAccepted: (drawId: string) => `quest-accepted:${drawId}`,
  cookingCompleted: (sessionId: string) => `cooking-completed:${sessionId}`,
  uniqueDish: (sessionId: string) => `unique-dish:${sessionId}`,
  varietyBonus: (sessionId: string) => `variety-bonus:${sessionId}`,
  reflection: (sessionId: string) => `reflection:${sessionId}`,
  dailyQuest: (dateKey: string, questCode: string) => `daily-quest:${dateKey}:${questCode}`,
  weeklyQuest: (weekKey: string, questCode: string) => `weekly-quest:${weekKey}:${questCode}`,
  achievement: (code: string) => `achievement:${code}`,
  progressionReset: (at: string) => `progression-reset:${at}`,
};
