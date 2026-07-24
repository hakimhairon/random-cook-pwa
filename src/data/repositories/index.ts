import { getDb, type RandomCookDatabase } from '../db/database';
import { createDishRepository, type DishRepository } from './dish.repo';
import { createDrawRepository, type DrawRepository } from './draw.repo';
import {
  createCookingSessionRepository,
  type CookingSessionRepository,
} from './cooking-session.repo';
import {
  createProgressRepository,
  createQuestRepository,
  createStreakRepository,
  createProfileRepository,
  type ProgressRepository,
  type QuestRepository,
  type StreakRepository,
  type ProfileRepository,
} from './progress.repo';
import {
  createSettingsRepository,
  createImageRepository,
  type SettingsRepository,
  type ImageRepository,
} from './settings.repo';

export interface Repositories {
  db: RandomCookDatabase;
  dishes: DishRepository;
  draws: DrawRepository;
  sessions: CookingSessionRepository;
  progress: ProgressRepository;
  quests: QuestRepository;
  streak: StreakRepository;
  profile: ProfileRepository;
  settings: SettingsRepository;
  images: ImageRepository;
}

export function createRepositories(db: RandomCookDatabase): Repositories {
  return {
    db,
    dishes: createDishRepository(db),
    draws: createDrawRepository(db),
    sessions: createCookingSessionRepository(db),
    progress: createProgressRepository(db),
    quests: createQuestRepository(db),
    streak: createStreakRepository(db),
    profile: createProfileRepository(db),
    settings: createSettingsRepository(db),
    images: createImageRepository(db),
  };
}

let repos: Repositories | undefined;

export function getRepositories(): Repositories {
  if (!repos) repos = createRepositories(getDb());
  return repos;
}

export type {
  DishRepository,
  DrawRepository,
  CookingSessionRepository,
  ProgressRepository,
  QuestRepository,
  StreakRepository,
  ProfileRepository,
  SettingsRepository,
  ImageRepository,
};
