import * as SQLite from 'expo-sqlite';

const CURRENT_DB_VERSION = 3;

export async function runMigrations(db: SQLite.SQLiteDatabase): Promise<void> {
  await db.execAsync('PRAGMA journal_mode = WAL; PRAGMA foreign_keys = ON;');

  const versionRow = await db.getFirstAsync<{ user_version: number }>('PRAGMA user_version');
  const currentVersion = versionRow?.user_version ?? 0;

  if (currentVersion < 2) {
    await db.execAsync(`
      DROP TABLE IF EXISTS foods;
      DROP TABLE IF EXISTS meal_logs;

      CREATE TABLE IF NOT EXISTS foods (
        id TEXT PRIMARY KEY NOT NULL,
        name TEXT NOT NULL,
        regional_name TEXT,
        category TEXT NOT NULL,
        preparation_state TEXT NOT NULL DEFAULT 'cooked',
        is_estimated INTEGER NOT NULL DEFAULT 0,
        serving_label TEXT NOT NULL,
        serving_grams REAL NOT NULL,
        calories_per_100g REAL NOT NULL,
        protein_per_100g REAL NOT NULL,
        carbs_per_100g REAL NOT NULL,
        fat_per_100g REAL NOT NULL,
        fiber_per_100g REAL NOT NULL DEFAULT 0,
        is_vegetarian INTEGER NOT NULL DEFAULT 1,
        is_custom INTEGER NOT NULL DEFAULT 0,
        is_favorite INTEGER NOT NULL DEFAULT 0,
        created_at TEXT NOT NULL
      );

      CREATE INDEX IF NOT EXISTS idx_foods_name ON foods(name);
      CREATE INDEX IF NOT EXISTS idx_foods_category ON foods(category);

      CREATE TABLE IF NOT EXISTS meal_logs (
        id TEXT PRIMARY KEY NOT NULL,
        date TEXT NOT NULL,
        meal_type TEXT NOT NULL,
        food_id TEXT NOT NULL,
        food_name TEXT NOT NULL,
        regional_name TEXT,
        preparation_state TEXT NOT NULL DEFAULT 'cooked',
        is_estimated INTEGER NOT NULL DEFAULT 0,
        serving_label TEXT NOT NULL,
        quantity_grams REAL NOT NULL,
        quantity_unit TEXT NOT NULL DEFAULT 'serving',
        servings_count REAL NOT NULL DEFAULT 1,
        calories REAL NOT NULL,
        protein REAL NOT NULL,
        carbs REAL NOT NULL,
        fat REAL NOT NULL,
        fiber REAL NOT NULL DEFAULT 0,
        logged_at TEXT NOT NULL
      );

      CREATE INDEX IF NOT EXISTS idx_meal_logs_date ON meal_logs(date);

      CREATE TABLE IF NOT EXISTS water_logs (
        id TEXT PRIMARY KEY NOT NULL,
        date TEXT NOT NULL,
        amount_ml INTEGER NOT NULL,
        logged_at TEXT NOT NULL
      );

      CREATE INDEX IF NOT EXISTS idx_water_logs_date ON water_logs(date);

      CREATE TABLE IF NOT EXISTS weight_logs (
        id TEXT PRIMARY KEY NOT NULL,
        date TEXT NOT NULL,
        weight_kg REAL NOT NULL,
        note TEXT,
        logged_at TEXT NOT NULL
      );

      CREATE INDEX IF NOT EXISTS idx_weight_logs_date ON weight_logs(date);

      CREATE TABLE IF NOT EXISTS user_profile (
        id INTEGER PRIMARY KEY CHECK (id = 1),
        name TEXT NOT NULL,
        age INTEGER NOT NULL,
        gender TEXT NOT NULL,
        height_cm REAL NOT NULL,
        current_weight_kg REAL NOT NULL,
        target_weight_kg REAL NOT NULL,
        activity_level TEXT NOT NULL,
        goal_type TEXT NOT NULL,
        calorie_target INTEGER NOT NULL,
        protein_target INTEGER NOT NULL,
        carbs_target INTEGER NOT NULL,
        fat_target INTEGER NOT NULL,
        water_target_ml INTEGER NOT NULL,
        updated_at TEXT NOT NULL
      );

      PRAGMA user_version = 2;
    `);
  }

  if (currentVersion < 3) {
    await db.execAsync(`
      DELETE FROM meal_logs WHERE id LIKE 'seed-%';
      DELETE FROM water_logs WHERE id LIKE 'seed-%';
      DELETE FROM weight_logs WHERE id LIKE 'seed-%';
      PRAGMA user_version = ${CURRENT_DB_VERSION};
    `);
  }
}
