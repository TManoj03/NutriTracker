export type MealType =
  | 'breakfast'
  | 'morning_snack'
  | 'lunch'
  | 'evening_snack'
  | 'dinner';

export type FoodCategory =
  | 'south_indian'
  | 'rice_grains'
  | 'vegetables'
  | 'fruits'
  | 'meat_chicken'
  | 'eggs'
  | 'dairy'
  | 'nuts_seeds'
  | 'snacks'
  | 'beverages';

export type PreparationState = 'cooked' | 'raw' | 'ready_to_eat';

export type QuantityUnit = 'grams' | 'serving';

export type Gender = 'male' | 'female' | 'other';

export type ActivityLevel =
  | 'sedentary'
  | 'light'
  | 'moderate'
  | 'active'
  | 'very_active';

export type GoalType = 'lose' | 'maintain' | 'gain';

export interface FoodItem {
  id: string;
  name: string;
  regionalName?: string;
  category: FoodCategory;
  preparationState: PreparationState;
  isEstimated: boolean;
  servingLabel: string;
  servingGrams: number;
  caloriesPer100g: number;
  proteinPer100g: number;
  carbsPer100g: number;
  fatPer100g: number;
  fiberPer100g: number;
  isVegetarian: boolean;
  isCustom: boolean;
  isFavorite: boolean;
  createdAt: string;
}

export interface MealLogEntry {
  id: string;
  date: string; // YYYY-MM-DD
  mealType: MealType;
  foodId: string;
  foodName: string;
  regionalName?: string;
  preparationState: PreparationState;
  isEstimated: boolean;
  servingLabel: string;
  quantityGrams: number;
  quantityUnit: QuantityUnit;
  servingsCount: number;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  fiber: number;
  loggedAt: string;
}

export interface WaterLogEntry {
  id: string;
  date: string; // YYYY-MM-DD
  amountMl: number;
  loggedAt: string;
}

export interface WeightLogEntry {
  id: string;
  date: string; // YYYY-MM-DD
  weightKg: number;
  note?: string;
  loggedAt: string;
}

export interface UserProfile {
  id: number;
  name: string;
  age: number;
  gender: Gender;
  heightCm: number;
  currentWeightKg: number;
  targetWeightKg: number;
  activityLevel: ActivityLevel;
  goalType: GoalType;
  calorieTarget: number;
  proteinTarget: number;
  carbsTarget: number;
  fatTarget: number;
  waterTargetMl: number;
  updatedAt: string;
}

export interface MacroTotals {
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  fiber: number;
}

export interface DailyNutritionSummary {
  date: string;
  totals: MacroTotals;
  byMeal: Record<MealType, MealLogEntry[]>;
  mealCalories: Record<MealType, number>;
  waterMl: number;
  waterLogs: WaterLogEntry[];
  latestWeightKg: number | null;
}

export interface DailyCaloriePoint {
  date: string;
  label: string;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  waterMl: number;
}

export interface WeightTrendPoint {
  date: string;
  label: string;
  weightKg: number;
}
