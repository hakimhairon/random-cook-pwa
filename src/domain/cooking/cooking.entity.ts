import type {
  EntityId,
  ISODateTime,
  Difficulty,
  MealType,
  CookingStatus,
} from '../shared/types';
import type { Ingredient, RecipeStep } from '../dish/dish.entity';

export interface DishSnapshot {
  sourceDishId: EntityId;
  name: string;
  description?: string;
  imageId?: EntityId;
  servings?: number;
  durationMinutes?: number;
  difficulty?: Difficulty;
  cuisine?: string;
  mealTypes: MealType[];
  dietaryLabels: string[];
  tags: string[];
  ingredients: Ingredient[];
  steps: RecipeStep[];
  snapshotAt: ISODateTime;
}

export interface RewardSummary {
  progressEventIds: EntityId[];
  xpAwarded: number;
  coinsAwarded: number;
  achievementCodes: string[];
  resultingLevel: number;
}

export interface CookingSession {
  id: EntityId;
  drawEventId?: EntityId;
  sourceDishId: EntityId;
  dish: DishSnapshot;
  status: CookingStatus;
  checkedIngredientIds: EntityId[];
  completedStepIds: EntityId[];
  currentStepId?: EntityId;
  startedAt: ISODateTime;
  updatedAt: ISODateTime;
  completedAt?: ISODateTime;
  abandonedAt?: ISODateTime;
  actualServings?: number;
  rating?: 1 | 2 | 3 | 4 | 5;
  note?: string;
  rewardSummary?: RewardSummary;
}
