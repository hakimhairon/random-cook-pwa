import type { RandomCookDatabase } from '../db/database';
import type { AppSettings } from '@config/settings';
import type { ImageAsset } from '@domain/dish/dish.entity';

export interface SettingsRepository {
  get(): Promise<AppSettings | undefined>;
  put(settings: AppSettings): Promise<void>;
}

export function createSettingsRepository(db: RandomCookDatabase): SettingsRepository {
  return {
    async get() {
      return db.settings.get('app-settings');
    },
    async put(settings) {
      await db.settings.put(settings);
    },
  };
}

export interface ImageRepository {
  get(id: string): Promise<ImageAsset | undefined>;
  put(image: ImageAsset): Promise<void>;
  delete(id: string): Promise<void>;
  /** Delete images not referenced by any dish or session snapshot. */
  pruneUnreferenced(referencedIds: Set<string>): Promise<number>;
}

export function createImageRepository(db: RandomCookDatabase): ImageRepository {
  return {
    async get(id) {
      return db.images.get(id);
    },
    async put(image) {
      await db.images.put(image);
    },
    async delete(id) {
      await db.images.delete(id);
    },
    async pruneUnreferenced(referencedIds) {
      const all = await db.images.toArray();
      const orphans = all.filter((img) => !referencedIds.has(img.id));
      await Promise.all(orphans.map((o) => db.images.delete(o.id)));
      return orphans.length;
    },
  };
}
