import { getDatabase } from '@/database/client';
import { WeightLogEntry } from '@/types/nutrition';

interface WeightLogRow {
  id: string;
  date: string;
  weight_kg: number;
  note: string | null;
  logged_at: string;
}

function mapWeightRow(row: WeightLogRow): WeightLogEntry {
  return {
    id: row.id,
    date: row.date,
    weightKg: row.weight_kg,
    note: row.note ?? undefined,
    loggedAt: row.logged_at,
  };
}

export const weightRepository = {
  async getAll(limit = 30): Promise<WeightLogEntry[]> {
    const db = await getDatabase();
    const rows = await db.getAllAsync<WeightLogRow>(
      'SELECT * FROM weight_logs ORDER BY date DESC, logged_at DESC LIMIT ?',
      limit
    );
    return rows.map(mapWeightRow);
  },

  async getLatest(): Promise<WeightLogEntry | null> {
    const db = await getDatabase();
    const row = await db.getFirstAsync<WeightLogRow>(
      'SELECT * FROM weight_logs ORDER BY date DESC, logged_at DESC LIMIT 1'
    );
    return row ? mapWeightRow(row) : null;
  },

  async addWeight(date: string, weightKg: number, note?: string): Promise<WeightLogEntry> {
    const db = await getDatabase();
    const id = `weight-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    const loggedAt = new Date().toISOString();

    await db.runAsync(
      'INSERT INTO weight_logs (id, date, weight_kg, note, logged_at) VALUES (?, ?, ?, ?, ?)',
      id,
      date,
      weightKg,
      note ?? null,
      loggedAt
    );

    // Keep user_profile current_weight_kg in sync with latest weight log
    await db.runAsync(
      'UPDATE user_profile SET current_weight_kg = ?, updated_at = ? WHERE id = 1',
      weightKg,
      loggedAt
    );

    return { id, date, weightKg, note, loggedAt };
  },

  async deleteById(id: string): Promise<void> {
    const db = await getDatabase();
    await db.runAsync('DELETE FROM weight_logs WHERE id = ?', id);
  },
};
