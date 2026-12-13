import {
  ActivityLevel,
  FoodCategory,
  GoalType,
  MealType,
  PreparationState,
} from '@/types/nutrition';

export function roundToOne(value: number): number {
  return Math.round(value * 10) / 10;
}

export function roundInt(value: number): number {
  return Math.round(value);
}

export const MEAL_TYPE_LABELS: Record<MealType, string> = {
  breakfast: 'Breakfast',
  morning_snack: 'Morning snacks',
  lunch: 'Lunch',
  evening_snack: 'Evening snacks',
  dinner: 'Dinner',
};

export const MEAL_TYPE_ORDER: MealType[] = [
  'breakfast',
  'morning_snack',
  'lunch',
  'evening_snack',
  'dinner',
];

export const FOOD_CATEGORY_LABELS: Record<FoodCategory, string> = {
  south_indian: 'South Indian foods',
  rice_grains: 'Rice and grains',
  vegetables: 'Vegetables',
  fruits: 'Fruits',
  meat_chicken: 'Meat and chicken',
  eggs: 'Eggs',
  dairy: 'Dairy',
  nuts_seeds: 'Nuts and seeds',
  snacks: 'Snacks',
  beverages: 'Beverages',
};

export const FOOD_CATEGORY_ORDER: FoodCategory[] = [
  'south_indian',
  'rice_grains',
  'vegetables',
  'fruits',
  'meat_chicken',
  'eggs',
  'dairy',
  'nuts_seeds',
  'snacks',
  'beverages',
];

export const PREPARATION_STATE_LABELS: Record<PreparationState, string> = {
  cooked: 'Cooked',
  raw: 'Raw',
  ready_to_eat: 'Ready',
};

export const ACTIVITY_LEVEL_LABELS: Record<ActivityLevel, string> = {
  sedentary: 'Sedentary (Desk job)',
  light: 'Lightly Active (1–3 days/wk)',
  moderate: 'Moderately Active (3–5 days/wk)',
  active: 'Very Active (6–7 days/wk)',
  very_active: 'Athlete / Physical job',
};

export const GOAL_TYPE_LABELS: Record<GoalType, string> = {
  lose: 'Fat Loss',
  maintain: 'Maintain Weight',
  gain: 'Muscle Gain',
};

export function formatWater(ml: number): string {
  if (ml >= 1000) {
    return `${roundToOne(ml / 1000)} L`;
  }
  return `${Math.round(ml)} ml`;
}
