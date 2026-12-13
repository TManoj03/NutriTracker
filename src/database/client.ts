import * as SQLite from 'expo-sqlite';

import { runMigrations } from './migrations';
import { seedInitialData } from './seed';

let dbInstance: SQLite.SQLiteDatabase | null = null;
let initPromise: Promise<SQLite.SQLiteDatabase> | null = null;

export async function getDatabase(): Promise<SQLite.SQLiteDatabase> {
  if (dbInstance) {
    return dbInstance;
  }

  if (!initPromise) {
    initPromise = (async () => {
      const db = await SQLite.openDatabaseAsync('nutritrack.db');
      await runMigrations(db);
      await seedInitialData(db);
      dbInstance = db;
      return db;
    })();
  }

  return initPromise;
}
