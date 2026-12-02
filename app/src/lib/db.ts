import * as SQLite from 'expo-sqlite';

let db: SQLite.SQLiteDatabase | null = null;

export async function getDb() {
  if (db) return db;
  db = await SQLite.openDatabaseAsync('artir.db');
  await db.execAsync(`
    PRAGMA journal_mode = WAL;
    PRAGMA foreign_keys = ON;

    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY NOT NULL,
      email TEXT,
      phone TEXT,
      full_name TEXT NOT NULL,
      role TEXT NOT NULL DEFAULT 'buyer',
      verification_level INTEGER NOT NULL DEFAULT 0,
      trust_score INTEGER NOT NULL DEFAULT 100,
      violation_score INTEGER NOT NULL DEFAULT 0,
      created_at INTEGER NOT NULL
    );

    CREATE TABLE IF NOT EXISTS auctions (
      id TEXT PRIMARY KEY NOT NULL,
      seller_id TEXT NOT NULL,
      title TEXT NOT NULL,
      category TEXT NOT NULL,
      condition_note TEXT,
      description TEXT,
      start_price REAL NOT NULL,
      current_price REAL NOT NULL,
      min_increment REAL NOT NULL,
      reserve_price REAL,
      starts_at INTEGER NOT NULL,
      ends_at INTEGER NOT NULL,
      extension_count INTEGER NOT NULL DEFAULT 0,
      status TEXT NOT NULL,
      winner_bid_id TEXT,
      photo_uri TEXT,
      created_at INTEGER NOT NULL,
      FOREIGN KEY (seller_id) REFERENCES users(id)
    );

    CREATE TABLE IF NOT EXISTS bids (
      id TEXT PRIMARY KEY NOT NULL,
      auction_id TEXT NOT NULL,
      bidder_id TEXT NOT NULL,
      amount REAL NOT NULL,
      source TEXT NOT NULL,
      idempotency_key TEXT NOT NULL UNIQUE,
      created_at INTEGER NOT NULL,
      FOREIGN KEY (auction_id) REFERENCES auctions(id),
      FOREIGN KEY (bidder_id) REFERENCES users(id)
    );

    CREATE TABLE IF NOT EXISTS pending_bids (
      local_id TEXT PRIMARY KEY NOT NULL,
      auction_id TEXT NOT NULL,
      amount REAL NOT NULL,
      idempotency_key TEXT NOT NULL UNIQUE,
      created_at INTEGER NOT NULL
    );

    CREATE TABLE IF NOT EXISTS meta (
      key TEXT PRIMARY KEY NOT NULL,
      value TEXT NOT NULL
    );
  `);
  return db;
}

export async function metaGet(key: string): Promise<string | null> {
  const database = await getDb();
  const row = await database.getFirstAsync<{ value: string }>(
    'SELECT value FROM meta WHERE key = ?',
    [key],
  );
  return row?.value ?? null;
}

export async function metaSet(key: string, value: string) {
  const database = await getDb();
  await database.runAsync(
    'INSERT OR REPLACE INTO meta (key, value) VALUES (?, ?)',
    [key, value],
  );
}

export function newId(prefix: string) {
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
}
