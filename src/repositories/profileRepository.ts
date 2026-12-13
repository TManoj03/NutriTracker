import { getDatabase } from '@/database/client';
import { ActivityLevel, Gender, GoalType, UserProfile } from '@/types/nutrition';

interface UserProfileRow {
  id: number;
  name: string;
  age: number;
  gender: string;
  height_cm: number;
  current_weight_kg: number;
  target_weight_kg: number;
  activity_level: string;
  goal_type: string;
  calorie_target: number;
  protein_target: number;
  carbs_target: number;
  fat_target: number;
  water_target_ml: number;
  updated_at: string;
}

function mapProfileRow(row: UserProfileRow): UserProfile {
  return {
    id: row.id,
    name: row.name,
    age: row.age,
    gender: row.gender as Gender,
    heightCm: row.height_cm,
    currentWeightKg: row.current_weight_kg,
    targetWeightKg: row.target_weight_kg,
    activityLevel: row.activity_level as ActivityLevel,
    goalType: row.goal_type as GoalType,
    calorieTarget: row.calorie_target,
    proteinTarget: row.protein_target,
    carbsTarget: row.carbs_target,
    fatTarget: row.fat_target,
    waterTargetMl: row.water_target_ml,
    updatedAt: row.updated_at,
  };
}

export const profileRepository = {
  async get(): Promise<UserProfile> {
    const db = await getDatabase();
    const row = await db.getFirstAsync<UserProfileRow>('SELECT * FROM user_profile WHERE id = 1');
    if (!row) {
      throw new Error('User profile not initialized');
    }
    return mapProfileRow(row);
  },

  async update(profile: Omit<UserProfile, 'id' | 'updatedAt'>): Promise<UserProfile> {
    const db = await getDatabase();
    const updatedAt = new Date().toISOString();

    await db.runAsync(
      `UPDATE user_profile SET
        name = ?, age = ?, gender = ?, height_cm = ?, current_weight_kg = ?,
        target_weight_kg = ?, activity_level = ?, goal_type = ?, calorie_target = ?,
        protein_target = ?, carbs_target = ?, fat_target = ?, water_target_ml = ?,
        updated_at = ?
      WHERE id = 1`,
      profile.name,
      profile.age,
      profile.gender,
      profile.heightCm,
      profile.currentWeightKg,
      profile.targetWeightKg,
      profile.activityLevel,
      profile.goalType,
      profile.calorieTarget,
      profile.proteinTarget,
      profile.carbsTarget,
      profile.fatTarget,
      profile.waterTargetMl,
      updatedAt
    );

    return {
      ...profile,
      id: 1,
      updatedAt,
    };
  },
};
