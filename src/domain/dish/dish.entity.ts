import type {
  EntityId,
  ISODateTime,
  Difficulty,
  MealType,
  DishStatus,
} from '../shared/types';

export interface Ingredient {
  id: EntityId;
  name: string;
  amount?: string;
  unit?: string;
  preparation?: string;
  optional: boolean;
  position: number;
}

export interface RecipeStep {
  id: EntityId;
  instruction: string;
  durationMinutes?: number;
  tip?: string;
  position: number;
}

export interface Dish {
  id: EntityId;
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
  favorite: boolean;
  status: DishStatus;
  cooldownUntil?: ISODateTime;
  createdAt: ISODateTime;
  updatedAt: ISODateTime;
  archivedAt?: ISODateTime;
}

export interface ImageAsset {
  id: EntityId;
  blob: Blob;
  mimeType: string;
  width: number;
  height: number;
  byteSize: number;
  sha256?: string;
  createdAt: ISODateTime;
}
