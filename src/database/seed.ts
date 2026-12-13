import * as SQLite from 'expo-sqlite';

import { INDIAN_FOOD_SEED } from '@/data/indianFoods';

export async function seedInitialData(db: SQLite.SQLiteDatabase): Promise<void> {
  const existingFoodCount = await db.getFirstAsync<{ count: number }>(
    'SELECT COUNT(*) as count FROM foods'
  );

  const now = new Date().toISOString();

  // Seed the reference Indian food catalog so users can search and log foods
  if ((existingFoodCount?.count ?? 0) === 0) {
    await db.withTransactionAsync(async () => {
      for (const food of INDIAN_FOOD_SEED) {
        await db.runAsync(
          `INSERT OR IGNORE INTO foods (
            id, name, regional_name, category, preparation_state, is_estimated,
            serving_label, serving_grams, calories_per_100g, protein_per_100g,
            carbs_per_100g, fat_per_100g, fiber_per_100g, is_vegetarian,
            is_custom, is_favorite, created_at
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0, ?, ?)`,
          food.id,
          food.name,
          food.regionalName ?? null,
          food.category,
          food.preparationState,
          food.isEstimated ? 1 : 0,
          food.servingLabel,
          food.servingGrams,
          food.caloriesPer100g,
          food.proteinPer100g,
          food.carbsPer100g,
          food.fatPer100g,
          food.fiberPer100g,
          food.isVegetarian ? 1 : 0,
          food.isFavorite ? 1 : 0,
          now
        );
      }
    });
  }

  // Ensure a clean baseline user_profile row exists (no dummy meal/water/weight logs)
  const existingProfile = await db.getFirstAsync<{ id: number }>(
    'SELECT id FROM user_profile WHERE id = 1'
  );

  if (!existingProfile) {
    await db.runAsync(
      `INSERT INTO user_profile (
        id, name, age, gender, height_cm, current_weight_kg, target_weight_kg,
        activity_level, goal_type, calorie_target, protein_target, carbs_target,
        fat_target, water_target_ml, updated_at
      ) VALUES (1, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      'User',
      25,
      'male',
      170,
      70.0,
      70.0,
      'moderate',
      'maintain',
      2000,
      120,
      230,
      65,
      2500,
      now
    );
  }
}
