import type { RandomCookDatabase } from '../db/database';
import type { CookingSession } from '@domain/cooking/cooking.entity';

export interface CookingSessionRepository {
  getActive(): Promise<CookingSession | undefined>;
  get(id: string): Promise<CookingSession | undefined>;
  put(session: CookingSession): Promise<void>;
  listCompleted(limit?: number): Promise<CookingSession[]>;
  listAll(): Promise<CookingSession[]>;
}

export function createCookingSessionRepository(
  db: RandomCookDatabase,
): CookingSessionRepository {
  return {
    async getActive() {
      return db.cookingSessions.where('status').equals('active').first();
    },
    async get(id) {
      return db.cookingSessions.get(id);
    },
    async put(session) {
      await db.cookingSessions.put(session);
    },
    async listCompleted(limit) {
      const items = await db.cookingSessions.where('status').equals('completed').toArray();
      const sorted = items.sort((a, b) =>
        (b.completedAt ?? '').localeCompare(a.completedAt ?? ''),
      );
      return typeof limit === 'number' ? sorted.slice(0, limit) : sorted;
    },
    async listAll() {
      return db.cookingSessions.toArray();
    },
  };
}
