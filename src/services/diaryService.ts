import { mealLogRepository } from '@/repositories/mealLogRepository';
import { waterRepository } from '@/repositories/waterRepository';
import { weightRepository } from '@/repositories/weightRepository';
import {
  DailyNutritionSummary,
  FoodItem,
  MealLogEntry,
  MealType,
  QuantityUnit,
} from '@/types/nutrition';
import { roundToOne } from '@/utils/format';

import { calculateNutritionFromGrams, sumMacroTotals } from './nutritionCalculator';

export const diaryService = {
  async getDailySummary(date: string): Promise<DailyNutritionSummary> {
    const [meals, waterLogs, latestWeight] = await Promise.all([
      mealLogRepository.getByDate(date),
      waterRepository.getByDate(date),
      weightRepository.getLatest(),
    ]);

    const byMeal: Record<MealType, MealLogEntry[]> = {
      breakfast: [],
      morning_snack: [],
      lunch: [],
      evening_snack: [],
      dinner: [],
    };

    const mealCalories: Record<MealType, number> = {
      breakfast: 0,
      morning_snack: 0,
      lunch: 0,
      evening_snack: 0,
      dinner: 0,
    };

    for (const meal of meals) {
      if (byMeal[meal.mealType]) {
        byMeal[meal.mealType].push(meal);
        mealCalories[meal.mealType] += meal.calories;
      }
    }

    const totals = sumMacroTotals(meals);
    const waterMl = waterLogs.reduce((sum, entry) => sum + entry.amountMl, 0);

    return {
      date,
      totals,
      byMeal,
      mealCalories,
      waterMl,
      waterLogs,
      latestWeightKg: latestWeight?.weightKg ?? null,
    };
  },

  async logFood(params: {
    date: string;
    mealType: MealType;
    food: FoodItem;
    quantity: number;
    quantityUnit: QuantityUnit;
  }): Promise<MealLogEntry> {
    const quantityGrams =
      params.quantityUnit === 'grams'
        ? roundToOne(params.quantity)
        : roundToOne(params.quantity * params.food.servingGrams);

    const servingsCount =
      params.quantityUnit === 'serving'
        ? roundToOne(params.quantity)
        : roundToOne(quantityGrams / Math.max(1, params.food.servingGrams));

    const scaled = calculateNutritionFromGrams(params.food, quantityGrams);

    return mealLogRepository.insert({
      date: params.date,
      mealType: params.mealType,
      foodId: params.food.id,
      foodName: params.food.name,
      regionalName: params.food.regionalName,
      preparationState: params.food.preparationState,
      isEstimated: params.food.isEstimated,
      servingLabel: params.food.servingLabel,
      quantityGrams,
      quantityUnit: params.quantityUnit,
      servingsCount,
      calories: scaled.calories,
      protein: scaled.protein,
      carbs: scaled.carbs,
      fat: scaled.fat,
      fiber: scaled.fiber,
    });
  },

  async duplicateMeal(params: {
    sourceEntries: MealLogEntry[];
    targetDate: string;
    targetMealType: MealType;
  }): Promise<void> {
    for (const entry of params.sourceEntries) {
      await mealLogRepository.insert({
        date: params.targetDate,
        mealType: params.targetMealType,
        foodId: entry.foodId,
        foodName: entry.foodName,
        regionalName: entry.regionalName,
        preparationState: entry.preparationState,
        isEstimated: entry.isEstimated,
        servingLabel: entry.servingLabel,
        quantityGrams: entry.quantityGrams,
        quantityUnit: entry.quantityUnit,
        servingsCount: entry.servingsCount,
        calories: entry.calories,
        protein: entry.protein,
        carbs: entry.carbs,
        fat: entry.fat,
        fiber: entry.fiber,
      });
    }
  },
};
