import type { Dish } from '../dish/dish.entity';
import type { DishSnapshot, CookingSession } from './cooking.entity';
import type { Clock, IdGenerator } from '../shared/ports';

function stripUndefined<T extends object>(obj: T): T {
  return Object.fromEntries(
    Object.entries(obj).filter(([, v]) => v !== undefined),
  ) as T;
}

/** Build an immutable snapshot of the current recipe. */
export function buildSnapshot(dish: Dish, snapshotAt: string): DishSnapshot {
  return stripUndefined({
    sourceDishId: dish.id,
    name: dish.name,
    description: dish.description,
    imageId: dish.imageId,
    servings: dish.servings,
    durationMinutes: dish.durationMinutes,
    difficulty: dish.difficulty,
    cuisine: dish.cuisine,
    mealTypes: [...dish.mealTypes],
    dietaryLabels: [...dish.dietaryLabels],
    tags: [...dish.tags],
    // Deep-copy nested arrays so later source edits cannot mutate the snapshot.
    ingredients: dish.ingredients.map((i) => ({ ...i })),
    steps: dish.steps.map((s) => ({ ...s })),
    snapshotAt,
  }) as DishSnapshot;
}

export interface AcceptQuestDeps {
  clock: Clock;
  ids: IdGenerator;
}

/** Create a fresh active cooking session from a dish. */
export function createSession(
  dish: Dish,
  deps: AcceptQuestDeps,
  drawEventId?: string,
): CookingSession {
  const now = deps.clock.nowIso();
  const firstStep = [...dish.steps].sort((a, b) => a.position - b.position)[0];
  return stripUndefined({
    id: deps.ids.create(),
    drawEventId,
    sourceDishId: dish.id,
    dish: buildSnapshot(dish, now),
    status: 'active',
    checkedIngredientIds: [],
    completedStepIds: [],
    currentStepId: firstStep?.id,
    startedAt: now,
    updatedAt: now,
  }) as CookingSession;
}

export function toggleIngredient(
  session: CookingSession,
  ingredientId: string,
  now: string,
): CookingSession {
  const checked = new Set(session.checkedIngredientIds);
  if (checked.has(ingredientId)) checked.delete(ingredientId);
  else checked.add(ingredientId);
  return { ...session, checkedIngredientIds: [...checked], updatedAt: now };
}

export function completeStep(
  session: CookingSession,
  stepId: string,
  now: string,
): CookingSession {
  const completed = new Set(session.completedStepIds);
  completed.add(stepId);
  // Advance current step to the next incomplete step by position.
  const ordered = [...session.dish.steps].sort((a, b) => a.position - b.position);
  const nextStep = ordered.find((s) => !completed.has(s.id));
  return {
    ...session,
    completedStepIds: [...completed],
    ...(nextStep ? { currentStepId: nextStep.id } : {}),
    updatedAt: now,
  };
}

export function uncompleteStep(
  session: CookingSession,
  stepId: string,
  now: string,
): CookingSession {
  const completed = new Set(session.completedStepIds);
  completed.delete(stepId);
  return { ...session, completedStepIds: [...completed], updatedAt: now };
}

export function setCurrentStep(
  session: CookingSession,
  stepId: string,
  now: string,
): CookingSession {
  return { ...session, currentStepId: stepId, updatedAt: now };
}

export function abandonSession(session: CookingSession, now: string): CookingSession {
  return { ...session, status: 'abandoned', abandonedAt: now, updatedAt: now };
}

export function allStepsComplete(session: CookingSession): boolean {
  if (session.dish.steps.length === 0) return true;
  return session.dish.steps.every((s) => session.completedStepIds.includes(s.id));
}
