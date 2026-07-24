import { z } from 'zod';

export const difficultySchema = z.enum(['easy', 'medium', 'hard']);
export const mealTypeSchema = z.enum([
  'breakfast',
  'lunch',
  'dinner',
  'snack',
  'dessert',
  'other',
]);
export const dishStatusSchema = z.enum(['active', 'archived']);

const isoDateTime = z.string().min(1);

export const ingredientSchema = z.object({
  id: z.string().min(1),
  name: z.string().trim().min(1).max(120),
  amount: z.string().max(60).optional(),
  unit: z.string().max(40).optional(),
  preparation: z.string().max(120).optional(),
  optional: z.boolean(),
  position: z.number().int().min(0),
});

export const recipeStepSchema = z.object({
  id: z.string().min(1),
  instruction: z.string().trim().min(1).max(1000),
  durationMinutes: z.number().int().min(1).max(1440).optional(),
  tip: z.string().max(500).optional(),
  position: z.number().int().min(0),
});

export const dishSchema = z.object({
  id: z.string().min(1),
  name: z.string().trim().min(1).max(100),
  description: z.string().max(1000).optional(),
  imageId: z.string().min(1).optional(),
  servings: z.number().int().min(1).max(100).optional(),
  durationMinutes: z.number().int().min(1).max(1440).optional(),
  difficulty: difficultySchema.optional(),
  cuisine: z.string().max(60).optional(),
  mealTypes: z.array(mealTypeSchema).max(6),
  dietaryLabels: z.array(z.string().max(60)).max(30),
  tags: z.array(z.string().max(60)).max(30),
  ingredients: z.array(ingredientSchema).max(200),
  steps: z.array(recipeStepSchema).max(200),
  favorite: z.boolean(),
  status: dishStatusSchema,
  cooldownUntil: isoDateTime.optional(),
  createdAt: isoDateTime,
  updatedAt: isoDateTime,
  archivedAt: isoDateTime.optional(),
});

/** Input schema for the dish form (only essentials required). */
const ingredientInputSchema = z.object({
  id: z.string(),
  name: z.string().max(120),
  amount: z.string().max(60).optional(),
  unit: z.string().max(40).optional(),
  preparation: z.string().max(120).optional(),
  optional: z.boolean(),
  position: z.number().int().min(0),
});

const recipeStepInputSchema = z.object({
  id: z.string(),
  instruction: z.string().max(1000),
  durationMinutes: z.number().int().min(1).max(1440).optional(),
  tip: z.string().max(500).optional(),
  position: z.number().int().min(0),
});

export const dishFormSchema = z.object({
  name: z.string().trim().min(1, 'Enter a dish name').max(100),
  description: z.string().max(1000).optional(),
  servings: z.number().int().min(1).max(100).optional(),
  durationMinutes: z.number().int().min(1).max(1440).optional(),
  difficulty: difficultySchema.optional(),
  cuisine: z.string().max(60).optional(),
  mealTypes: z.array(mealTypeSchema),
  dietaryLabels: z.array(z.string().max(60)),
  tags: z.array(z.string().max(60)),
  ingredients: z.array(ingredientInputSchema),
  steps: z.array(recipeStepInputSchema),
});

export type DishFormValues = z.infer<typeof dishFormSchema>;
