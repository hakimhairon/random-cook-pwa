import type { RandomCookDatabase } from '../db/database';
import type { Dish } from '@domain/dish/dish.entity';

export interface DishQuery {
  includeArchived?: boolean;
  search?: string;
}

export interface DishRepository {
  get(id: string): Promise<Dish | undefined>;
  list(query?: DishQuery): Promise<Dish[]>;
  countActive(): Promise<number>;
  put(dish: Dish): Promise<void>;
  archive(id: string, at: string): Promise<void>;
  restore(id: string, at: string): Promise<void>;
  deletePermanently(id: string): Promise<void>;
}

export function createDishRepository(db: RandomCookDatabase): DishRepository {
  return {
    async get(id) {
      return db.dishes.get(id);
    },
    async list(query) {
      let dishes = await db.dishes.toArray();
      if (!query?.includeArchived) {
        dishes = dishes.filter((d) => d.status === 'active');
      }
      if (query?.search) {
        const needle = query.search.trim().toLowerCase();
        if (needle) {
          dishes = dishes.filter((d) => d.name.toLowerCase().includes(needle));
        }
      }
      return dishes.sort((a, b) => a.name.localeCompare(b.name));
    },
    async countActive() {
      return db.dishes.where('status').equals('active').count();
    },
    async put(dish) {
      await db.dishes.put(dish);
    },
    async archive(id, at) {
      await db.dishes.update(id, { status: 'archived', archivedAt: at, updatedAt: at });
    },
    async restore(id, at) {
      await db.dishes.update(id, { status: 'active', archivedAt: undefined, updatedAt: at });
    },
    async deletePermanently(id) {
      await db.dishes.delete(id);
    },
  };
}
