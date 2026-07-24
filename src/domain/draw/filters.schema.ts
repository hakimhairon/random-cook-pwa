import { z } from 'zod';
import { difficultySchema, mealTypeSchema } from '../dish/dish.schema';

export const drawFiltersSchema = z.object({
  mealTypes: z.array(mealTypeSchema),
  maxDurationMinutes: z.number().int().min(1).max(1440).optional(),
  difficulties: z.array(difficultySchema),
  cuisines: z.array(z.string().max(60)),
  dietaryLabels: z.array(z.string().max(60)),
  tags: z.array(z.string().max(60)),
  favoritesOnly: z.boolean(),
  excludeRecentlyCooked: z.boolean(),
});

export const drawWeightPolicySchema = z.object({
  favoriteMultiplier: z.number().positive().max(10),
  neverCookedMultiplier: z.number().positive().max(10),
  rerollPenaltyFloor: z.number().min(0).max(1),
  recentHistoryWindow: z.number().int().min(0).max(50),
});
