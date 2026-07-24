// Pure shared domain types. No React, Dexie, or browser globals.

export type EntityId = string;
export type ISODateTime = string;
export type LocalDateKey = string; // YYYY-MM-DD at event location/timezone
export type ISOWeekKey = string; // YYYY-Www

export type Difficulty = 'easy' | 'medium' | 'hard';
export type MealType =
  | 'breakfast'
  | 'lunch'
  | 'dinner'
  | 'snack'
  | 'dessert'
  | 'other';
export type DishStatus = 'active' | 'archived';
export type CookingStatus = 'active' | 'completed' | 'abandoned';
export type DrawAction = 'pending' | 'accepted' | 'rerolled' | 'skipped';
export type ThemePreference = 'system' | 'light' | 'dark';
export type MotionPreference = 'system' | 'full' | 'reduced';

export const MEAL_TYPES: readonly MealType[] = [
  'breakfast',
  'lunch',
  'dinner',
  'snack',
  'dessert',
  'other',
];

export const DIFFICULTIES: readonly Difficulty[] = ['easy', 'medium', 'hard'];

export const SUGGESTED_CUISINES: readonly string[] = [
  'Malaysian',
  'Chinese',
  'Indian',
  'Indonesian',
  'Thai',
  'Japanese',
  'Korean',
  'Italian',
  'Middle Eastern',
  'Western',
  'Fusion',
  'Other',
];

export const SUGGESTED_DIETARY_LABELS: readonly string[] = [
  'Vegetarian',
  'Vegan',
  'Pescatarian',
  'No pork',
  'Dairy-free',
  'Gluten-free',
];
