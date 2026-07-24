import type { EntityId, ISODateTime, LocalDateKey, ISOWeekKey } from '../shared/types';

export type ProgressEventType =
  | 'onboarding_completed'
  | 'complete_dish_created'
  | 'quest_accepted'
  | 'cooking_completed'
  | 'unique_dish_completed'
  | 'variety_bonus'
  | 'completion_reflection_added'
  | 'daily_quest_completed'
  | 'weekly_quest_completed'
  | 'achievement_unlocked'
  | 'progression_reset';

export interface ProgressEvent {
  id: EntityId;
  type: ProgressEventType;
  sourceKey: string;
  xpDelta: number;
  coinDelta: number;
  localDateKey: LocalDateKey;
  isoWeekKey: ISOWeekKey;
  metadata: Record<string, string | number | boolean | null>;
  createdAt: ISODateTime;
}

export interface AchievementDefinition {
  code: string;
  name: string;
  description: string;
  tier: 'starter' | 'explorer' | 'mastery';
  xpReward: number;
  coinReward: number;
  iconKey: string;
  hiddenUntilUnlocked: boolean;
}

export interface AchievementUnlock {
  id: EntityId;
  achievementCode: string;
  sourceProgressEventId: EntityId;
  unlockedAt: ISODateTime;
}

export interface GeneratedQuest {
  id: EntityId;
  code: string;
  cadence: 'daily' | 'weekly';
  periodKey: LocalDateKey | ISOWeekKey;
  target: number;
  progress: number;
  status: 'active' | 'completed' | 'expired' | 'swapped';
  rewardXp: number;
  rewardCoins: number;
  generatedAt: ISODateTime;
  completedAt?: ISODateTime;
}

export interface StreakState {
  currentDays: number;
  bestDays: number;
  lastCompletionDate?: LocalDateKey;
  restDayTokens: number;
  totalCompletedSessionsAtLastToken: number;
  updatedAt: ISODateTime;
}

export interface LocalProfile {
  id: EntityId;
  displayName?: string;
  onboardingCompleted: boolean;
  createdAt: ISODateTime;
  updatedAt: ISODateTime;
}
