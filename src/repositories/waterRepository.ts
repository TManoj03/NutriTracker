import { getDatabase } from '@/database/client';
import { WaterLogEntry } from '@/types/nutrition';

interface WaterLogRow {
  id: string;
  date: string;
  amount_ml: number;
  logged_at: string;
}

function mapWaterRow(row: WaterLogRow): WaterLogEntry {
  return {
    id: row.id,
    date: row.date,
    amountMl: row.amount_ml,
    loggedAt: row.logged_at,
  };
}

export const waterRepository = {
  async getByDate(date: string): Promise<WaterLogEntry[]> {
    const db = await getDatabase();
    const rows = await db.getAllAsync<WaterLogRow>(
      'SELECT * FROM water_logs WHERE date = ? ORDER BY logged_at DESC',
      date
    );
    return rows.map(mapWaterRow);
  },

  async getByDateRange(startDate: string, endDate: string): Promise<WaterLogEntry[]> {
    const db = await getDatabase();
    const rows = await db.getAllAsync<WaterLogRow>(
      'SELECT * FROM water_logs WHERE date >= ? AND date <= ? ORDER BY date ASC',
      startDate,
      endDate
    );
    return rows.map(mapWaterRow);
  },

  async addWater(date: string, amountMl: number): Promise<WaterLogEntry> {
    const db = await getDatabase();
    const id = `water-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    const loggedAt = new Date().toISOString();

    await db.runAsync(
      'INSERT INTO water_logs (id, date, amount_ml, logged_at) VALUES (?, ?, ?, ?)',
      id,
      date,
      amountMl,
      loggedAt
    );

    return { id, date, amountMl, loggedAt };
  },

  async deleteById(id: string): Promise<void> {
    const db = await getDatabase();
    await db.runAsync('DELETE FROM water_logs WHERE id = ?', id);
  },
};
