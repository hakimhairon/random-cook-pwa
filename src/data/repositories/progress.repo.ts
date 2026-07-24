import type { RandomCookDatabase } from '../db/database';
import type {
  ProgressEvent,
  AchievementUnlock,
  GeneratedQuest,
  StreakState,
  LocalProfile,
} from '@domain/progression/progression.entity';
import type { StoredStreak } from '../db/database';

export interface ProgressRepository {
  append(event: ProgressEvent): Promise<'created' | 'duplicate'>;
  listEvents(): Promise<ProgressEvent[]>;
  hasSourceKey(sourceKey: string): Promise<boolean>;
  getAchievement(code: string): Promise<AchievementUnlock | undefined>;
  listAchievements(): Promise<AchievementUnlock[]>;
  unlockAchievement(unlock: AchievementUnlock): Promise<'created' | 'duplicate'>;
}

export function createProgressRepository(db: RandomCookDatabase): ProgressRepository {
  return {
    async append(event) {
      const existing = await db.progressEvents.where('sourceKey').equals(event.sourceKey).first();
      if (existing) return 'duplicate';
      try {
        await db.progressEvents.add(event);
        return 'created';
      } catch {
        return 'duplicate';
      }
    },
    async listEvents() {
      return db.progressEvents.toArray();
    },
    async hasSourceKey(sourceKey) {
      const existing = await db.progressEvents.where('sourceKey').equals(sourceKey).first();
      return existing !== undefined;
    },
    async getAchievement(code) {
      return db.achievementUnlocks.where('achievementCode').equals(code).first();
    },
    async listAchievements() {
      return db.achievementUnlocks.toArray();
    },
    async unlockAchievement(unlock) {
      const existing = await db.achievementUnlocks
        .where('achievementCode')
        .equals(unlock.achievementCode)
        .first();
      if (existing) return 'duplicate';
      try {
        await db.achievementUnlocks.add(unlock);
        return 'created';
      } catch {
        return 'duplicate';
      }
    },
  };
}

export interface QuestRepository {
  get(periodKey: string, code: string): Promise<GeneratedQuest | undefined>;
  listByPeriod(periodKey: string): Promise<GeneratedQuest[]>;
  put(quest: GeneratedQuest): Promise<void>;
}

export function createQuestRepository(db: RandomCookDatabase): QuestRepository {
  return {
    async get(periodKey, code) {
      return db.generatedQuests.where('[periodKey+code]').equals([periodKey, code]).first();
    },
    async listByPeriod(periodKey) {
      return db.generatedQuests.where('periodKey').equals(periodKey).toArray();
    },
    async put(quest) {
      await db.generatedQuests.put(quest);
    },
  };
}

export interface StreakRepository {
  get(): Promise<StreakState | undefined>;
  put(state: StreakState): Promise<void>;
}

export function createStreakRepository(db: RandomCookDatabase): StreakRepository {
  return {
    async get() {
      const row = await db.streak.get('streak');
      if (!row) return undefined;
      const { id: _id, ...state } = row;
      return state;
    },
    async put(state) {
      const stored: StoredStreak = { id: 'streak', ...state };
      await db.streak.put(stored);
    },
  };
}

export interface ProfileRepository {
  get(): Promise<LocalProfile | undefined>;
  put(profile: LocalProfile): Promise<void>;
}

export function createProfileRepository(db: RandomCookDatabase): ProfileRepository {
  return {
    async get() {
      return db.profiles.toCollection().first();
    },
    async put(profile) {
      await db.profiles.put(profile);
    },
  };
}
