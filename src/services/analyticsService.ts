import { mealLogRepository } from '@/repositories/mealLogRepository';
import { waterRepository } from '@/repositories/waterRepository';
import { weightRepository } from '@/repositories/weightRepository';
import { DailyCaloriePoint, WeightTrendPoint } from '@/types/nutrition';
import { formatShortDay, getLastNDaysKeys, toDateKey } from '@/utils/date';
import { roundInt, roundToOne } from '@/utils/format';

export interface AnalyticsOverview {
  dailyPoints: DailyCaloriePoint[];
  weightPoints: WeightTrendPoint[];
  averageCalories: number;
  averageProtein: number;
  averageWaterMl: number;
  daysOnTrack: number;
}

export const analyticsService = {
  async getOverview(days: number, calorieTarget: number): Promise<AnalyticsOverview> {
    const endDate = toDateKey();
    const dateKeys = getLastNDaysKeys(endDate, days);
    const startDate = dateKeys[0] ?? endDate;

    const [meals, waterLogs, weightLogs] = await Promise.all([
      mealLogRepository.getByDateRange(startDate, endDate),
      waterRepository.getByDateRange(startDate, endDate),
      weightRepository.getAll(20),
    ]);

    const pointMap = new Map<string, DailyCaloriePoint>();
    for (const key of dateKeys) {
      pointMap.set(key, {
        date: key,
        label: formatShortDay(key),
        calories: 0,
        protein: 0,
        carbs: 0,
        fat: 0,
        waterMl: 0,
      });
    }

    for (const meal of meals) {
      const pt = pointMap.get(meal.date);
      if (pt) {
        pt.calories += meal.calories;
        pt.protein = roundToOne(pt.protein + meal.protein);
        pt.carbs = roundToOne(pt.carbs + meal.carbs);
        pt.fat = roundToOne(pt.fat + meal.fat);
      }
    }

    for (const water of waterLogs) {
      const pt = pointMap.get(water.date);
      if (pt) {
        pt.waterMl += water.amountMl;
      }
    }

    const dailyPoints = Array.from(pointMap.values());
    const activeDays = dailyPoints.filter((d) => d.calories > 0);
    const divisor = Math.max(1, activeDays.length);

    const averageCalories = roundInt(
      activeDays.reduce((sum, d) => sum + d.calories, 0) / divisor
    );
    const averageProtein = roundInt(
      activeDays.reduce((sum, d) => sum + d.protein, 0) / divisor
    );
    const averageWaterMl = roundInt(
      dailyPoints.reduce((sum, d) => sum + d.waterMl, 0) / Math.max(1, dailyPoints.length)
    );
    const daysOnTrack = activeDays.filter(
      (d) => Math.abs(d.calories - calorieTarget) <= calorieTarget * 0.15
    ).length;

    // Weight points sorted oldest -> newest
    const weightPoints: WeightTrendPoint[] = [...weightLogs]
      .reverse()
      .map((entry) => ({
        date: entry.date,
        label: formatShortDay(entry.date),
        weightKg: entry.weightKg,
      }));

    return {
      dailyPoints,
      weightPoints,
      averageCalories,
      averageProtein,
      averageWaterMl,
      daysOnTrack,
    };
  },
};
