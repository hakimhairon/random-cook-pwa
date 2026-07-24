import type { Dish } from '@domain/dish/dish.entity';
import type { Difficulty, MealType } from '@domain/shared/types';
import type { Clock, IdGenerator } from '@domain/shared/ports';

export interface SeedDish {
  code: string;
  name: string;
  mealTypes: MealType[];
  durationMinutes: number;
  difficulty: Difficulty;
  servings: number;
  cuisine?: string;
  tags: string[];
  ingredients: string[];
  steps: string[];
}

export const SEED_DISHES: readonly SeedDish[] = [
  {
    code: 'SEED_NASI_GORENG',
    name: 'Simple Nasi Goreng',
    mealTypes: ['lunch', 'dinner'],
    durationMinutes: 25,
    difficulty: 'easy',
    servings: 2,
    cuisine: 'Malaysian-inspired',
    tags: ['rice', 'quick', 'Malaysian-inspired'],
    ingredients: [
      '3 cups cooked and cooled rice',
      '2 eggs',
      '2 cloves garlic, finely chopped',
      '1 small onion, sliced',
      '1 cup mixed vegetables',
      '2 tablespoons soy sauce, adjust to taste',
      '1 tablespoon cooking oil',
      'Spring onion or cucumber for serving, optional',
    ],
    steps: [
      'Prepare and measure all ingredients before heating the pan.',
      'Heat oil in a large pan, then cook onion and garlic until aromatic.',
      'Move the aromatics aside and cook the eggs, breaking them into pieces.',
      'Add vegetables and cook until they reach your preferred texture.',
      'Add rice and stir thoroughly until hot throughout.',
      'Add soy sauce gradually, mix, taste, and adjust.',
      'Serve with optional spring onion or cucumber.',
    ],
  },
  {
    code: 'SEED_TOMATO_PASTA',
    name: 'Tomato Garlic Pasta',
    mealTypes: ['lunch', 'dinner'],
    durationMinutes: 25,
    difficulty: 'easy',
    servings: 2,
    cuisine: 'Italian-inspired',
    tags: ['pasta', 'pantry', 'vegetarian-option'],
    ingredients: [
      '180 g pasta',
      '2 cloves garlic, sliced or chopped',
      '1 tablespoon olive or cooking oil',
      '1 can chopped tomatoes or equivalent prepared tomato',
      'Salt and black pepper to taste',
      'Dried herbs or fresh basil, optional',
      'Grated cheese, optional',
    ],
    steps: [
      'Cook pasta according to its package instructions and reserve a little cooking water.',
      'Heat oil gently and cook garlic without burning it.',
      'Add tomato and simmer until slightly thickened.',
      'Season to taste and add herbs if using.',
      'Toss pasta through the sauce, adding a little reserved water if needed.',
      'Serve with optional cheese or herbs.',
    ],
  },
  {
    code: 'SEED_EGG_FRIED_RICE',
    name: 'Egg Fried Rice',
    mealTypes: ['lunch', 'dinner'],
    durationMinutes: 20,
    difficulty: 'easy',
    servings: 2,
    tags: ['rice', 'quick'],
    ingredients: [
      '3 cups cooked and cooled rice',
      '2 eggs',
      '1 cup chopped vegetables',
      '2 tablespoons soy sauce, adjust to taste',
      '1 tablespoon cooking oil',
      'Spring onion, optional',
    ],
    steps: [
      'Break up cold rice so there are no large clumps.',
      'Heat oil and cook the eggs, then move them to the side.',
      'Add vegetables and cook to your preferred texture.',
      'Add rice and stir until hot throughout.',
      'Add soy sauce gradually and combine with the egg.',
      'Serve with optional spring onion.',
    ],
  },
  {
    code: 'SEED_VEG_STIR_FRY',
    name: 'Vegetable Stir-Fry',
    mealTypes: ['lunch', 'dinner'],
    durationMinutes: 20,
    difficulty: 'easy',
    servings: 2,
    tags: ['vegetables', 'quick'],
    ingredients: [
      '3 cups mixed sliced vegetables',
      '2 cloves garlic, chopped',
      '1 tablespoon cooking oil',
      '1–2 tablespoons soy sauce, adjust to taste',
      '2 tablespoons water',
      'Rice or noodles for serving, optional',
    ],
    steps: [
      'Cut vegetables into pieces of similar cooking size.',
      'Heat oil and briefly cook garlic.',
      'Add firmer vegetables first, followed by faster-cooking vegetables.',
      'Add water if needed, then cover briefly to help vegetables cook.',
      'Add soy sauce gradually and toss.',
      'Serve alone or with prepared rice/noodles.',
    ],
  },
  {
    code: 'SEED_OMELETTE',
    name: 'Loaded Omelette',
    mealTypes: ['breakfast', 'lunch'],
    durationMinutes: 15,
    difficulty: 'easy',
    servings: 1,
    tags: ['eggs', 'quick'],
    ingredients: [
      '2–3 eggs',
      '2 tablespoons milk or water, optional',
      '1/2 cup chopped cooked filling such as vegetables or cheese',
      'Salt and pepper to taste',
      '1 teaspoon cooking oil or butter',
    ],
    steps: [
      'Beat eggs with optional milk/water and seasoning.',
      'Heat oil or butter in a suitable pan.',
      'Add the egg and cook gently.',
      'Add prepared filling when the egg begins to set.',
      'Fold and continue cooking to your preferred doneness.',
      'Serve immediately.',
    ],
  },
  {
    code: 'SEED_TUNA_SANDWICH',
    name: 'Tuna Sandwich',
    mealTypes: ['breakfast', 'lunch', 'snack'],
    durationMinutes: 10,
    difficulty: 'easy',
    servings: 2,
    tags: ['no-cook', 'quick'],
    ingredients: [
      '1 can tuna, drained',
      '2 tablespoons mayonnaise or preferred dressing',
      'Black pepper to taste',
      '4 slices bread',
      'Lettuce, cucumber, or tomato, optional',
    ],
    steps: [
      'Mix drained tuna with dressing and pepper.',
      'Add optional vegetables to the bread.',
      'Divide tuna mixture between sandwiches.',
      'Close, slice, and serve.',
    ],
  },
  {
    code: 'SEED_OAT_BOWL',
    name: 'Fruit Oat Bowl',
    mealTypes: ['breakfast'],
    durationMinutes: 10,
    difficulty: 'easy',
    servings: 1,
    tags: ['breakfast', 'quick'],
    ingredients: [
      '1/2 cup oats',
      'Milk, yogurt, or preferred alternative as needed',
      '1 portion fruit',
      'Nuts, seeds, or honey, optional',
    ],
    steps: [
      'Prepare oats according to the product instructions or preferred method.',
      'Add milk/yogurt to reach the preferred consistency.',
      'Top with prepared fruit.',
      'Add optional nuts, seeds, or honey.',
    ],
  },
  {
    code: 'SEED_CHICKEN_SOUP',
    name: 'Simple Chicken Soup',
    mealTypes: ['lunch', 'dinner'],
    durationMinutes: 45,
    difficulty: 'medium',
    servings: 4,
    tags: ['soup', 'comfort'],
    ingredients: [
      '500 g chicken pieces suitable for soup',
      '1 onion, chopped',
      '2 cloves garlic, chopped',
      '2 carrots, sliced',
      '2 potatoes, cut into pieces',
      '1.5 litres water or suitable stock',
      'Salt and pepper to taste',
      'Herbs, optional',
    ],
    steps: [
      'Prepare ingredients using separate clean equipment as appropriate.',
      'Add chicken, onion, garlic, and liquid to a pot.',
      'Bring to a controlled simmer and cook according to trusted guidance for the chicken pieces used.',
      'Add carrots and potatoes with enough time for them to become tender.',
      'Confirm the chicken is safely cooked using appropriate food-safety guidance.',
      'Season to taste and serve.',
    ],
  },
];

/** Convert a seed template into a fresh, editable dish with new UUIDs. */
export function seedToDish(
  seed: SeedDish,
  deps: { ids: IdGenerator; clock: Clock },
): Dish {
  const now = deps.clock.nowIso();
  return {
    id: deps.ids.create(),
    name: seed.name,
    servings: seed.servings,
    durationMinutes: seed.durationMinutes,
    difficulty: seed.difficulty,
    ...(seed.cuisine ? { cuisine: seed.cuisine } : {}),
    mealTypes: [...seed.mealTypes],
    dietaryLabels: [],
    tags: [...seed.tags],
    ingredients: seed.ingredients.map((name, position) => ({
      id: deps.ids.create(),
      name,
      optional: false,
      position,
    })),
    steps: seed.steps.map((instruction, position) => ({
      id: deps.ids.create(),
      instruction,
      position,
    })),
    favorite: false,
    status: 'active',
    createdAt: now,
    updatedAt: now,
  };
}
