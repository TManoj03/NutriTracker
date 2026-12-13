import { getDatabase } from '@/database/client';
import { FoodCategory, FoodItem, PreparationState } from '@/types/nutrition';

interface FoodRow {
  id: string;
  name: string;
  regional_name: string | null;
  category: string;
  preparation_state: string;
  is_estimated: number;
  serving_label: string;
  serving_grams: number;
  calories_per_100g: number;
  protein_per_100g: number;
  carbs_per_100g: number;
  fat_per_100g: number;
  fiber_per_100g: number;
  is_vegetarian: number;
  is_custom: number;
  is_favorite: number;
  created_at: string;
}

function mapFoodRow(row: FoodRow): FoodItem {
  return {
    id: row.id,
    name: row.name,
    regionalName: row.regional_name ?? undefined,
    category: row.category as FoodCategory,
    preparationState: row.preparation_state as PreparationState,
    isEstimated: row.is_estimated === 1,
    servingLabel: row.serving_label,
    servingGrams: row.serving_grams,
    caloriesPer100g: row.calories_per_100g,
    proteinPer100g: row.protein_per_100g,
    carbsPer100g: row.carbs_per_100g,
    fatPer100g: row.fat_per_100g,
    fiberPer100g: row.fiber_per_100g,
    isVegetarian: row.is_vegetarian === 1,
    isCustom: row.is_custom === 1,
    isFavorite: row.is_favorite === 1,
    createdAt: row.created_at,
  };
}

export interface FoodSearchParams {
  query?: string;
  category?: FoodCategory | 'all' | 'favorites';
}

export const foodRepository = {
  async search(params: FoodSearchParams = {}): Promise<FoodItem[]> {
    const db = await getDatabase();
    const conditions: string[] = [];
    const args: (string | number)[] = [];

    if (params.category === 'favorites') {
      conditions.push('is_favorite = 1');
    } else if (params.category && params.category !== 'all') {
      conditions.push('category = ?');
      args.push(params.category);
    }

    if (params.query && params.query.trim().length > 0) {
      const q = `%${params.query.trim()}%`;
      conditions.push('(name LIKE ? OR regional_name LIKE ?)');
      args.push(q, q);
    }

    const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
    const rows = await db.getAllAsync<FoodRow>(
      `SELECT * FROM foods ${whereClause} ORDER BY is_favorite DESC, is_custom DESC, name ASC`,
      ...args
    );
    return rows.map(mapFoodRow);
  },

  async getById(id: string): Promise<FoodItem | null> {
    const db = await getDatabase();
    const row = await db.getFirstAsync<FoodRow>('SELECT * FROM foods WHERE id = ?', id);
    return row ? mapFoodRow(row) : null;
  },

  async createCustom(
    input: Omit<FoodItem, 'id' | 'isCustom' | 'isFavorite' | 'createdAt'>
  ): Promise<FoodItem> {
    const db = await getDatabase();
    const id = `custom-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    const createdAt = new Date().toISOString();

    await db.runAsync(
      `INSERT INTO foods (
        id, name, regional_name, category, preparation_state, is_estimated,
        serving_label, serving_grams, calories_per_100g, protein_per_100g,
        carbs_per_100g, fat_per_100g, fiber_per_100g, is_vegetarian,
        is_custom, is_favorite, created_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1, 1, ?)`,
      id,
      input.name,
      input.regionalName ?? null,
      input.category,
      input.preparationState,
      input.isEstimated ? 1 : 0,
      input.servingLabel,
      input.servingGrams,
      input.caloriesPer100g,
      input.proteinPer100g,
      input.carbsPer100g,
      input.fatPer100g,
      input.fiberPer100g,
      input.isVegetarian ? 1 : 0,
      createdAt
    );

    return {
      ...input,
      id,
      isCustom: true,
      isFavorite: true,
      createdAt,
    };
  },

  async toggleFavorite(id: string, isFavorite: boolean): Promise<void> {
    const db = await getDatabase();
    await db.runAsync('UPDATE foods SET is_favorite = ? WHERE id = ?', isFavorite ? 1 : 0, id);
  },
};
