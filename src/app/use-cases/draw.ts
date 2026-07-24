import type { AppContext } from '../container';
import type { DrawEvent, DrawFilters, DrawWeightPolicy, DrawOutcome } from '@domain/draw/draw.entity';
import { runDrawPipeline, type DrawPipelineInput } from '@domain/draw/draw.pipeline';
import { NotFoundError } from '@domain/shared/errors';

export interface DrawResult {
  outcome: DrawOutcome;
  drawEvent?: DrawEvent;
}

interface CompletionData {
  recentCompletions: string[];
  cookedDishIds: Set<string>;
}

async function gatherCompletionData(ctx: AppContext): Promise<CompletionData> {
  const completed = await ctx.repos.sessions.listCompleted();
  const recentCompletions = completed.map((s) => s.sourceDishId);
  const cookedDishIds = new Set(recentCompletions);
  return { recentCompletions, cookedDishIds };
}

async function lastAcceptedDishId(ctx: AppContext): Promise<string | undefined> {
  const recent = await ctx.repos.draws.recent(25);
  const accepted = recent.find((d) => d.action === 'accepted' && d.selectedDishId);
  return accepted?.selectedDishId;
}

/** Compute an eligible-count preview without persisting an event. */
export async function previewEligible(
  ctx: AppContext,
  filters: DrawFilters,
): Promise<DrawOutcome> {
  const dishes = await ctx.repos.dishes.list({ includeArchived: true });
  const settings = await ctx.repos.settings.get();
  const policy = settings?.drawPolicy ?? defaultPolicy();
  const { recentCompletions, cookedDishIds } = await gatherCompletionData(ctx);
  const lastAccepted = await lastAcceptedDishId(ctx);
  const input: DrawPipelineInput = {
    dishes,
    filters,
    policy,
    now: ctx.clock.now(),
    recentCompletions,
    cookedDishIds,
    ...(lastAccepted !== undefined ? { lastAcceptedDishId: lastAccepted } : {}),
  };
  return runDrawPipeline(input, ctx.random);
}

/** Perform a draw and persist the resolved event before result actions. */
export async function performDraw(
  ctx: AppContext,
  filters: DrawFilters,
  options: { rerollFromDrawId?: string; rerollSeenDishIds?: Set<string> } = {},
): Promise<DrawResult> {
  const dishes = await ctx.repos.dishes.list({ includeArchived: true });
  const settings = await ctx.repos.settings.get();
  const policy = settings?.drawPolicy ?? defaultPolicy();
  const { recentCompletions, cookedDishIds } = await gatherCompletionData(ctx);
  const lastAccepted = await lastAcceptedDishId(ctx);

  const input: DrawPipelineInput = {
    dishes,
    filters,
    policy,
    now: ctx.clock.now(),
    recentCompletions,
    cookedDishIds,
    ...(lastAccepted !== undefined ? { lastAcceptedDishId: lastAccepted } : {}),
    ...(options.rerollSeenDishIds ? { rerollSeenDishIds: options.rerollSeenDishIds } : {}),
  };

  const outcome = runDrawPipeline(input, ctx.random);
  if (outcome.kind === 'empty') {
    return { outcome };
  }

  const now = ctx.clock.nowIso();
  const event: DrawEvent = {
    id: ctx.ids.create(),
    filters,
    policy,
    eligibleDishIds: outcome.eligibleDishIds,
    selectedDishId: outcome.dishId,
    weights: outcome.weights,
    reasons: outcome.reasons,
    relaxedRules: outcome.relaxedRules,
    action: 'pending',
    ...(options.rerollFromDrawId ? { rerollFromDrawId: options.rerollFromDrawId } : {}),
    createdAt: now,
    resolvedAt: now,
  };
  await ctx.repos.draws.create(event);
  return { outcome, drawEvent: event };
}

/** Reroll: mark the previous event rerolled and create a linked draw. Free. */
export async function reroll(ctx: AppContext, previousDrawId: string): Promise<DrawResult> {
  const previous = await ctx.repos.draws.get(previousDrawId);
  if (!previous) throw new NotFoundError('Draw not found');
  const seen = new Set<string>(previous.selectedDishId ? [previous.selectedDishId] : []);
  // Include the whole reroll chain's seen dishes.
  let cursor: DrawEvent | undefined = previous;
  while (cursor?.rerollFromDrawId) {
    cursor = await ctx.repos.draws.get(cursor.rerollFromDrawId);
    if (cursor?.selectedDishId) seen.add(cursor.selectedDishId);
  }
  await ctx.repos.draws.put({ ...previous, action: 'rerolled' });
  return performDraw(ctx, previous.filters, {
    rerollFromDrawId: previousDrawId,
    rerollSeenDishIds: seen,
  });
}

export async function markAccepted(ctx: AppContext, drawId: string): Promise<void> {
  const event = await ctx.repos.draws.get(drawId);
  if (!event) throw new NotFoundError('Draw not found');
  await ctx.repos.draws.put({ ...event, action: 'accepted' });
}

/** Skip today: cooldown until next local midnight; mark the draw skipped. */
export async function skipToday(ctx: AppContext, drawId: string): Promise<string> {
  const event = await ctx.repos.draws.get(drawId);
  if (!event?.selectedDishId) throw new NotFoundError('Draw not found');
  const cooldownUntil = nextLocalMidnightIso(ctx.clock.now());
  const dish = await ctx.repos.dishes.get(event.selectedDishId);
  if (dish) {
    await ctx.repos.dishes.put({ ...dish, cooldownUntil, updatedAt: ctx.clock.nowIso() });
  }
  await ctx.repos.draws.put({ ...event, action: 'skipped' });
  return event.selectedDishId;
}

export async function undoSkip(ctx: AppContext, dishId: string, drawId?: string): Promise<void> {
  const dish = await ctx.repos.dishes.get(dishId);
  if (dish) {
    await ctx.repos.dishes.put({ ...dish, cooldownUntil: undefined, updatedAt: ctx.clock.nowIso() });
  }
  if (drawId) {
    const event = await ctx.repos.draws.get(drawId);
    if (event) await ctx.repos.draws.put({ ...event, action: 'pending' });
  }
}

export async function getDrawEvent(ctx: AppContext, id: string): Promise<DrawEvent | undefined> {
  return ctx.repos.draws.get(id);
}

function nextLocalMidnightIso(now: Date): string {
  const next = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1, 0, 0, 0, 0);
  return next.toISOString();
}

function defaultPolicy(): DrawWeightPolicy {
  return {
    favoriteMultiplier: 1.25,
    neverCookedMultiplier: 1.2,
    rerollPenaltyFloor: 0.6,
    recentHistoryWindow: 3,
  };
}
