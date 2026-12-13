import { getDatabase } from '@/database/client';
import {
  MealLogEntry,
  MealType,
  PreparationState,
  QuantityUnit,
} from '@/types/nutrition';

interface MealLogRow {
  id: string;
  date: string;
  meal_type: string;
  food_id: string;
  food_name: string;
  regional_name: string | null;
  preparation_state: string;
  is_estimated: number;
  serving_label: string;
  quantity_grams: number;
  quantity_unit: string;
  servings_count: number;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  fiber: number;
  logged_at: string;
}

function mapMealLogRow(row: MealLogRow): MealLogEntry {
  return {
    id: row.id,
    date: row.date,
    mealType: row.meal_type as MealType,
    foodId: row.food_id,
    foodName: row.food_name,
    regionalName: row.regional_name ?? undefined,
    preparationState: row.preparation_state as PreparationState,
    isEstimated: row.is_estimated === 1,
    servingLabel: row.serving_label,
    quantityGrams: row.quantity_grams,
    quantityUnit: row.quantity_unit as QuantityUnit,
    servingsCount: row.servings_count,
    calories: row.calories,
    protein: row.protein,
    carbs: row.carbs,
    fat: row.fat,
    fiber: row.fiber,
    loggedAt: row.logged_at,
  };
}

export const mealLogRepository = {
  async getById(id: string): Promise<MealLogEntry | null> {
    const db = await getDatabase();
    const row = await db.getFirstAsync<MealLogRow>(
      'SELECT * FROM meal_logs WHERE id = ?',
      id
    );
    return row ? mapMealLogRow(row) : null;
  },

  async getByDate(date: string): Promise<MealLogEntry[]> {
    const db = await getDatabase();
    const rows = await db.getAllAsync<MealLogRow>(
      'SELECT * FROM meal_logs WHERE date = ? ORDER BY logged_at DESC',
      date
    );
    return rows.map(mapMealLogRow);
  },

  async getByDateRange(startDate: string, endDate: string): Promise<MealLogEntry[]> {
    const db = await getDatabase();
    const rows = await db.getAllAsync<MealLogRow>(
      'SELECT * FROM meal_logs WHERE date >= ? AND date <= ? ORDER BY date ASC, logged_at ASC',
      startDate,
      endDate
    );
    return rows.map(mapMealLogRow);
  },

  async insert(entry: Omit<MealLogEntry, 'id' | 'loggedAt'>): Promise<MealLogEntry> {
    const db = await getDatabase();
    const id = `meal-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    const loggedAt = new Date().toISOString();

    await db.runAsync(
      `INSERT INTO meal_logs (
        id, date, meal_type, food_id, food_name, regional_name, preparation_state,
        is_estimated, serving_label, quantity_grams, quantity_unit, servings_count,
        calories, protein, carbs, fat, fiber, logged_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      id,
      entry.date,
      entry.mealType,
      entry.foodId,
      entry.foodName,
      entry.regionalName ?? null,
      entry.preparationState,
      entry.isEstimated ? 1 : 0,
      entry.servingLabel,
      entry.quantityGrams,
      entry.quantityUnit,
      entry.servingsCount,
      entry.calories,
      entry.protein,
      entry.carbs,
      entry.fat,
      entry.fiber,
      loggedAt
    );

    return {
      ...entry,
      id,
      loggedAt,
    };
  },

  async update(
    id: string,
    patch: {
      mealType: MealType;
      quantityGrams: number;
      servingsCount: number;
      calories: number;
      protein: number;
      carbs: number;
      fat: number;
      fiber: number;
    }
  ): Promise<void> {
    const db = await getDatabase();
    await db.runAsync(
      `UPDATE meal_logs SET
        meal_type = ?, quantity_grams = ?, servings_count = ?,
        calories = ?, protein = ?, carbs = ?, fat = ?, fiber = ?
      WHERE id = ?`,
      patch.mealType,
      patch.quantityGrams,
      patch.servingsCount,
      patch.calories,
      patch.protein,
      patch.carbs,
      patch.fat,
      patch.fiber,
      id
    );
  },

  async deleteById(id: string): Promise<void> {
    const db = await getDatabase();
    await db.runAsync('DELETE FROM meal_logs WHERE id = ?', id);
  },
};
