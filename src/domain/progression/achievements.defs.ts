import type { AchievementDefinition } from './progression.entity';

export const ACHIEVEMENTS: readonly AchievementDefinition[] = [
  // Starter
  { code: 'FIRST_DRAW', name: 'Fate Decided', description: 'Complete your first meal draw.', tier: 'starter', xpReward: 10, coinReward: 5, iconKey: 'draw', hiddenUntilUnlocked: false },
  { code: 'FIRST_COOK', name: 'Quest Complete', description: 'Finish your first cooking quest.', tier: 'starter', xpReward: 25, coinReward: 5, iconKey: 'cook', hiddenUntilUnlocked: false },
  { code: 'COOKBOOK_5', name: 'Recipe Recruiter', description: 'Build a cookbook with five active dishes.', tier: 'starter', xpReward: 20, coinReward: 5, iconKey: 'book', hiddenUntilUnlocked: false },
  { code: 'FIRST_NEW_DISH', name: 'Brave Bite', description: 'Cook a dish for the first time.', tier: 'starter', xpReward: 20, coinReward: 5, iconKey: 'new', hiddenUntilUnlocked: false },
  { code: 'STREAK_3', name: 'Three-Day Sizzle', description: 'Cook on three consecutive streak days.', tier: 'starter', xpReward: 20, coinReward: 5, iconKey: 'flame', hiddenUntilUnlocked: false },
  // Explorer
  { code: 'UNIQUE_10', name: 'Flavor Explorer', description: 'Complete ten unique dishes.', tier: 'explorer', xpReward: 50, coinReward: 15, iconKey: 'compass', hiddenUntilUnlocked: false },
  { code: 'CUISINE_5', name: 'Passport to Flavor', description: 'Explore five cuisines or collections.', tier: 'explorer', xpReward: 50, coinReward: 15, iconKey: 'globe', hiddenUntilUnlocked: false },
  { code: 'QUICK_5', name: 'Weeknight Wizard', description: 'Complete five quick dishes.', tier: 'explorer', xpReward: 40, coinReward: 15, iconKey: 'bolt', hiddenUntilUnlocked: false },
  { code: 'STREAK_7', name: 'Full Week Feast', description: 'Reach a seven-day streak.', tier: 'explorer', xpReward: 50, coinReward: 15, iconKey: 'week', hiddenUntilUnlocked: false },
  { code: 'COOK_25', name: 'Reliable Cook', description: 'Complete twenty-five cooking quests.', tier: 'explorer', xpReward: 50, coinReward: 15, iconKey: 'medal', hiddenUntilUnlocked: false },
  // Mastery
  { code: 'UNIQUE_25', name: 'Flavor Atlas', description: 'Complete twenty-five unique dishes.', tier: 'mastery', xpReward: 100, coinReward: 30, iconKey: 'atlas', hiddenUntilUnlocked: false },
  { code: 'COOK_100', name: 'Hundred Plates', description: 'Complete one hundred cooking quests.', tier: 'mastery', xpReward: 100, coinReward: 30, iconKey: 'plates', hiddenUntilUnlocked: false },
  { code: 'STREAK_30', name: 'Kitchen Rhythm', description: 'Reach a thirty-day streak.', tier: 'mastery', xpReward: 100, coinReward: 30, iconKey: 'rhythm', hiddenUntilUnlocked: false },
  { code: 'RATING_25', name: 'Taste Historian', description: 'Rate twenty-five completed meals.', tier: 'mastery', xpReward: 75, coinReward: 20, iconKey: 'star', hiddenUntilUnlocked: false },
];

export const ACHIEVEMENTS_BY_CODE: Record<string, AchievementDefinition> =
  Object.fromEntries(ACHIEVEMENTS.map((a) => [a.code, a]));
