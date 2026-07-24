import type { AppContext } from '../container';
import type { Dish } from '@domain/dish/dish.entity';
import type { DishFormValues } from '@domain/dish/dish.schema';
import { dishFormSchema } from '@domain/dish/dish.schema';
import { createDishFromForm, applyFormToDish, duplicateDish as duplicateDomain } from '@domain/dish/dish.factory';
import { isCompleteRecipe } from '@domain/dish/dish.rules';
import { NotFoundError, ValidationError } from '@domain/shared/errors';
import { sourceKeys } from '@domain/progression/source-key';
import { XP, DAILY_CAP } from '@domain/progression/reward-policy';
import { recordProgress } from './progression';
import type { DishQuery } from '@data/repositories/dish.repo';

export async function createDish(ctx: AppContext, values: DishFormValues): Promise<Dish> {
  const parsed = dishFormSchema.safeParse(values);
  if (!parsed.success) throw new ValidationError('Invalid dish', parsed.error.issues);
  const dish = createDishFromForm(parsed.data, ctx);
  await ctx.repos.dishes.put(dish);
  if (isCompleteRecipe(dish)) {
    await recordDishCreatedReward(ctx, dish.id);
  }
  return dish;
}

/** Award XP for creating a complete dish (first 30, then 10/dish, cap 100/day). */
async function recordDishCreatedReward(ctx: AppContext, dishId: string): Promise<void> {
  const events = await ctx.repos.progress.listEvents();
  const priorComplete = events.filter((e) => e.type === 'complete_dish_created');
  const isFirst = priorComplete.length === 0;
  let xp: number = isFirst ? XP.firstCompleteDish : XP.anotherCompleteDish;
  if (!isFirst) {
    const today = ctx.clock.localDate();
    const todayXp = priorComplete
      .filter((e) => e.localDateKey === today)
      .reduce((sum, e) => sum + e.xpDelta, 0);
    if (todayXp >= DAILY_CAP.anotherCompleteDish) xp = 0;
    else xp = Math.min(xp, DAILY_CAP.anotherCompleteDish - todayXp);
  }
  await recordProgress(ctx, {
    type: 'complete_dish_created',
    sourceKey: sourceKeys.dishCreated(dishId),
    xpDelta: xp,
    coinDelta: 0,
    metadata: { dishId },
  });
}

export async function updateDish(
  ctx: AppContext,
  id: string,
  values: DishFormValues,
): Promise<Dish> {
  const existing = await ctx.repos.dishes.get(id);
  if (!existing) throw new NotFoundError('Dish not found');
  const parsed = dishFormSchema.safeParse(values);
  if (!parsed.success) throw new ValidationError('Invalid dish', parsed.error.issues);
  const updated = applyFormToDish(existing, parsed.data, ctx);
  await ctx.repos.dishes.put(updated);
  return updated;
}

export async function duplicateDish(ctx: AppContext, id: string): Promise<Dish> {
  const existing = await ctx.repos.dishes.get(id);
  if (!existing) throw new NotFoundError('Dish not found');
  const copy = duplicateDomain(existing, ctx);
  await ctx.repos.dishes.put(copy);
  return copy;
}

export async function archiveDish(ctx: AppContext, id: string): Promise<void> {
  await ctx.repos.dishes.archive(id, ctx.clock.nowIso());
}

export async function restoreDish(ctx: AppContext, id: string): Promise<void> {
  await ctx.repos.dishes.restore(id, ctx.clock.nowIso());
}

export async function setFavorite(ctx: AppContext, id: string, favorite: boolean): Promise<void> {
  const existing = await ctx.repos.dishes.get(id);
  if (!existing) throw new NotFoundError('Dish not found');
  await ctx.repos.dishes.put({ ...existing, favorite, updatedAt: ctx.clock.nowIso() });
}

export async function setSkipCooldown(ctx: AppContext, id: string, cooldownUntil?: string): Promise<void> {
  const existing = await ctx.repos.dishes.get(id);
  if (!existing) throw new NotFoundError('Dish not found');
  await ctx.repos.dishes.put({
    ...existing,
    ...(cooldownUntil ? { cooldownUntil } : { cooldownUntil: undefined }),
    updatedAt: ctx.clock.nowIso(),
  });
}

/**
 * Permanently delete a dish. Historical snapshots remain in cooking sessions.
 * Prunes the dish image only if no other dish or snapshot references it.
 */
export async function deleteDishPermanently(ctx: AppContext, id: string): Promise<void> {
  const dish = await ctx.repos.dishes.get(id);
  await ctx.repos.dishes.deletePermanently(id);
  if (dish?.imageId) {
    const referenced = await collectReferencedImageIds(ctx);
    if (!referenced.has(dish.imageId)) {
      await ctx.repos.images.delete(dish.imageId);
    }
  }
}

export async function searchDishes(ctx: AppContext, query?: DishQuery): Promise<Dish[]> {
  return ctx.repos.dishes.list(query);
}

async function collectReferencedImageIds(ctx: AppContext): Promise<Set<string>> {
  const ids = new Set<string>();
  const dishes = await ctx.repos.dishes.list({ includeArchived: true });
  for (const d of dishes) if (d.imageId) ids.add(d.imageId);
  const sessions = await ctx.repos.sessions.listAll();
  for (const s of sessions) if (s.dish.imageId) ids.add(s.dish.imageId);
  return ids;
}
