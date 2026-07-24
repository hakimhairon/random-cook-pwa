import type { Dish, Ingredient, RecipeStep } from './dish.entity';
import type { DishFormValues } from './dish.schema';
import type { Clock, IdGenerator } from '../shared/ports';
import { normalizePositions } from '../shared/utils';

export interface DishFactoryDeps {
  clock: Clock;
  ids: IdGenerator;
}

function stripUndefined<T extends object>(obj: T): T {
  return Object.fromEntries(
    Object.entries(obj).filter(([, v]) => v !== undefined),
  ) as T;
}

function buildIngredients(
  values: DishFormValues['ingredients'],
  ids: IdGenerator,
): Ingredient[] {
  return normalizePositions(
    values
      .filter((i) => i.name.trim().length > 0)
      .map((i) =>
        stripUndefined({
          ...i,
          id: i.id || ids.create(),
          name: i.name.trim(),
        }),
      ),
  );
}

function buildSteps(
  values: DishFormValues['steps'],
  ids: IdGenerator,
): RecipeStep[] {
  return normalizePositions(
    values
      .filter((s) => s.instruction.trim().length > 0)
      .map((s) =>
        stripUndefined({
          ...s,
          id: s.id || ids.create(),
          instruction: s.instruction.trim(),
        }),
      ),
  );
}

/** Build a brand-new active dish from validated form values. */
export function createDishFromForm(
  values: DishFormValues,
  deps: DishFactoryDeps,
): Dish {
  const now = deps.clock.nowIso();
  return stripUndefined({
    id: deps.ids.create(),
    name: values.name.trim(),
    description: values.description,
    servings: values.servings,
    durationMinutes: values.durationMinutes,
    difficulty: values.difficulty,
    cuisine: values.cuisine,
    mealTypes: values.mealTypes,
    dietaryLabels: values.dietaryLabels,
    tags: values.tags,
    ingredients: buildIngredients(values.ingredients, deps.ids),
    steps: buildSteps(values.steps, deps.ids),
    favorite: false,
    status: 'active',
    createdAt: now,
    updatedAt: now,
  }) as Dish;
}

/** Apply validated form values to an existing dish, preserving identity. */
export function applyFormToDish(
  existing: Dish,
  values: DishFormValues,
  deps: DishFactoryDeps,
): Dish {
  return stripUndefined({
    ...existing,
    name: values.name.trim(),
    description: values.description,
    servings: values.servings,
    durationMinutes: values.durationMinutes,
    difficulty: values.difficulty,
    cuisine: values.cuisine,
    mealTypes: values.mealTypes,
    dietaryLabels: values.dietaryLabels,
    tags: values.tags,
    ingredients: buildIngredients(values.ingredients, deps.ids),
    steps: buildSteps(values.steps, deps.ids),
    updatedAt: deps.clock.nowIso(),
  }) as Dish;
}

/** Create a duplicate of a dish with a new identity and "(copy)" suffix. */
export function duplicateDish(source: Dish, deps: DishFactoryDeps): Dish {
  const now = deps.clock.nowIso();
  return stripUndefined({
    ...source,
    id: deps.ids.create(),
    name: `${source.name} (copy)`.slice(0, 100),
    favorite: false,
    status: 'active',
    cooldownUntil: undefined,
    archivedAt: undefined,
    ingredients: source.ingredients.map((i) => ({ ...i, id: deps.ids.create() })),
    steps: source.steps.map((s) => ({ ...s, id: deps.ids.create() })),
    createdAt: now,
    updatedAt: now,
  }) as Dish;
}
