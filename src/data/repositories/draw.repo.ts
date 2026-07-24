import type { RandomCookDatabase } from '../db/database';
import type { DrawEvent } from '@domain/draw/draw.entity';

export interface DrawRepository {
  create(event: DrawEvent): Promise<void>;
  put(event: DrawEvent): Promise<void>;
  get(id: string): Promise<DrawEvent | undefined>;
  recent(limit: number): Promise<DrawEvent[]>;
}

export function createDrawRepository(db: RandomCookDatabase): DrawRepository {
  return {
    async create(event) {
      await db.drawEvents.add(event);
    },
    async put(event) {
      await db.drawEvents.put(event);
    },
    async get(id) {
      return db.drawEvents.get(id);
    },
    async recent(limit) {
      const all = await db.drawEvents.orderBy('createdAt').reverse().limit(limit).toArray();
      return all;
    },
  };
}
