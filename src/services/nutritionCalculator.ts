import {
  ActivityLevel,
  FoodItem,
  Gender,
  GoalType,
  MacroTotals,
  MealLogEntry,
} from '@/types/nutrition';
import { roundInt, roundToOne } from '@/utils/format';

const ACTIVITY_MULTIPLIERS: Record<ActivityLevel, number> = {
  sedentary: 1.2,
  light: 1.375,
  moderate: 1.55,
  active: 1.725,
  very_active: 1.9,
};

export interface RecommendedTargets {
  bmr: number;
  tdee: number;
  calorieTarget: number;
  proteinTarget: number;
  carbsTarget: number;
  fatTarget: number;
  waterTargetMl: number;
}

/**
 * Computes BMR (Mifflin-St Jeor), TDEE, and balanced Indian-diet friendly macro targets.
 */
export function calculateRecommendedTargets(params: {
  age: number;
  gender: Gender;
  heightCm: number;
  weightKg: number;
  activityLevel: ActivityLevel;
  goalType: GoalType;
}): RecommendedTargets {
  const { age, gender, heightCm, weightKg, activityLevel, goalType } = params;

  const genderOffset = gender === 'male' ? 5 : gender === 'female' ? -161 : -78;
  const bmr = 10 * weightKg + 6.25 * heightCm - 5 * age + genderOffset;
  const tdee = bmr * ACTIVITY_MULTIPLIERS[activityLevel];

  let calorieTarget = tdee;
  if (goalType === 'lose') {
    calorieTarget = Math.max(1200, tdee - 450);
  } else if (goalType === 'gain') {
    calorieTarget = tdee + 320;
  }

  const proteinPerKg = goalType === 'maintain' ? 1.4 : 1.65;
  const proteinTarget = roundInt(weightKg * proteinPerKg);
  const proteinCalories = proteinTarget * 4;

  const fatCalories = calorieTarget * 0.28;
  const fatTarget = roundInt(fatCalories / 9);

  const remainingCalories = Math.max(100, calorieTarget - proteinCalories - fatCalories);
  const carbsTarget = roundInt(remainingCalories / 4);

  const rawWater = weightKg * 35;
  const waterTargetMl = Math.max(2000, Math.round(rawWater / 250) * 250);

  return {
    bmr: roundInt(bmr),
    tdee: roundInt(tdee),
    calorieTarget: roundInt(calorieTarget),
    proteinTarget,
    carbsTarget,
    fatTarget,
    waterTargetMl,
  };
}

/**
 * Core nutrition formula:
 * calculatedNutrition = (nutritionPer100g * quantityInGrams) / 100
 */
export function calculateNutritionFromGrams(
  food: Pick<
    FoodItem,
    | 'caloriesPer100g'
    | 'proteinPer100g'
    | 'carbsPer100g'
    | 'fatPer100g'
    | 'fiberPer100g'
  >,
  quantityInGrams: number
): MacroTotals {
  const safeGrams = Math.max(0, quantityInGrams);
  return {
    calories: roundInt((food.caloriesPer100g * safeGrams) / 100),
    protein: roundToOne((food.proteinPer100g * safeGrams) / 100),
    carbs: roundToOne((food.carbsPer100g * safeGrams) / 100),
    fat: roundToOne((food.fatPer100g * safeGrams) / 100),
    fiber: roundToOne((food.fiberPer100g * safeGrams) / 100),
  };
}

export function sumMacroTotals(entries: MealLogEntry[]): MacroTotals {
  return entries.reduce<MacroTotals>(
    (acc, item) => ({
      calories: acc.calories + item.calories,
      protein: roundToOne(acc.protein + item.protein),
      carbs: roundToOne(acc.carbs + item.carbs),
      fat: roundToOne(acc.fat + item.fat),
      fiber: roundToOne(acc.fiber + item.fiber),
    }),
    { calories: 0, protein: 0, carbs: 0, fat: 0, fiber: 0 }
  );
}

export function calculateBmi(weightKg: number, heightCm: number): {
  bmi: number;
  category: string;
} {
  const heightM = heightCm / 100;
  if (heightM <= 0) return { bmi: 0, category: 'Unknown' };
  const bmi = roundToOne(weightKg / (heightM * heightM));

  let category = 'Normal';
  if (bmi < 18.5) category = 'Underweight';
  else if (bmi < 23) category = 'Healthy';
  else if (bmi < 25) category = 'Overweight';
  else category = 'Obese';

  return { bmi, category };
}
