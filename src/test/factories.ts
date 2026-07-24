import type { Dish } from '@domain/dish/dish.entity';

let counter = 0;

export function makeDish(overrides: Partial<Dish> = {}): Dish {
  counter += 1;
  const id = overrides.id ?? `dish-${counter}`;
  return {
    id,
    name: overrides.name ?? `Dish ${counter}`,
    mealTypes: overrides.mealTypes ?? ['dinner'],
    dietaryLabels: overrides.dietaryLabels ?? [],
    tags: overrides.tags ?? [],
    ingredients: overrides.ingredients ?? [],
    steps: overrides.steps ?? [],
    favorite: overrides.favorite ?? false,
    status: overrides.status ?? 'active',
    createdAt: overrides.createdAt ?? '2026-01-01T00:00:00.000Z',
    updatedAt: overrides.updatedAt ?? '2026-01-01T00:00:00.000Z',
    ...overrides,
  };
}

export function makeCompleteDish(overrides: Partial<Dish> = {}): Dish {
  return makeDish({
    ingredients: [
      { id: 'ing-1', name: 'Salt', optional: false, position: 0 },
    ],
    steps: [{ id: 'step-1', instruction: 'Cook it.', position: 0 }],
    ...overrides,
  });
}
