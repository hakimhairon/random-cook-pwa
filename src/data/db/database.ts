import Dexie, { type Table } from 'dexie';
import type { Dish, ImageAsset } from '@domain/dish/dish.entity';
import type { DrawEvent } from '@domain/draw/draw.entity';
import type { CookingSession } from '@domain/cooking/cooking.entity';
import type {
  ProgressEvent,
  AchievementUnlock,
  GeneratedQuest,
  StreakState,
  LocalProfile,
} from '@domain/progression/progression.entity';
import type { AppSettings } from '@config/settings';

export interface StoredStreak extends StreakState {
  id: 'streak';
}

export interface MetaRow {
  key: string;
  value: string;
}

export const DB_NAME = 'random-cook';
export const DB_VERSION = 1;

export class RandomCookDatabase extends Dexie {
  dishes!: Table<Dish, string>;
  images!: Table<ImageAsset, string>;
  drawEvents!: Table<DrawEvent, string>;
  cookingSessions!: Table<CookingSession, string>;
  progressEvents!: Table<ProgressEvent, string>;
  achievementUnlocks!: Table<AchievementUnlock, string>;
  generatedQuests!: Table<GeneratedQuest, string>;
  profiles!: Table<LocalProfile, string>;
  settings!: Table<AppSettings, string>;
  streak!: Table<StoredStreak, string>;
  meta!: Table<MetaRow, string>;

  constructor(name: string = DB_NAME) {
    super(name);
    this.version(DB_VERSION).stores({
      dishes:
        '&id, name, status, favorite, updatedAt, archivedAt, *mealTypes, cuisine, *dietaryLabels, *tags',
      images: '&id, createdAt, sha256',
      drawEvents: '&id, selectedDishId, action, createdAt, resolvedAt',
      cookingSessions:
        '&id, sourceDishId, status, startedAt, completedAt, [status+updatedAt]',
      progressEvents: '&id, &sourceKey, type, localDateKey, isoWeekKey, createdAt',
      achievementUnlocks: '&id, &achievementCode, unlockedAt',
      generatedQuests: '&id, &[periodKey+code], cadence, status, periodKey',
      profiles: '&id',
      settings: '&id',
      streak: '&id',
      meta: '&key',
    });
  }
}

let instance: RandomCookDatabase | undefined;

export function getDb(): RandomCookDatabase {
  if (!instance) instance = new RandomCookDatabase();
  return instance;
}

/** For tests: create an isolated database instance. */
export function createTestDb(name: string): RandomCookDatabase {
  return new RandomCookDatabase(name);
}
