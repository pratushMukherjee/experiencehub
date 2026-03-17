import initSqlJs, { Database } from 'sql.js';
import fs from 'fs';
import path from 'path';
import { config } from './config';

let db: Database | null = null;
let dbFilePath: string | null = null;

const SCHEMA = `
  CREATE TABLE IF NOT EXISTS events (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    event_type TEXT NOT NULL,
    event_name TEXT NOT NULL,
    user_id TEXT NOT NULL,
    session_id TEXT NOT NULL,
    page_url TEXT,
    properties TEXT,
    timestamp TEXT NOT NULL DEFAULT (datetime('now')),
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  );
  CREATE INDEX IF NOT EXISTS idx_events_type ON events(event_type);
  CREATE INDEX IF NOT EXISTS idx_events_user ON events(user_id);
  CREATE INDEX IF NOT EXISTS idx_events_timestamp ON events(timestamp);

  CREATE TABLE IF NOT EXISTS experiments (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    description TEXT,
    status TEXT NOT NULL DEFAULT 'draft',
    variant_a_name TEXT NOT NULL DEFAULT 'Control',
    variant_b_name TEXT NOT NULL DEFAULT 'Variant B',
    traffic_split REAL NOT NULL DEFAULT 0.5,
    variant_a_conversions INTEGER NOT NULL DEFAULT 0,
    variant_b_conversions INTEGER NOT NULL DEFAULT 0,
    variant_a_impressions INTEGER NOT NULL DEFAULT 0,
    variant_b_impressions INTEGER NOT NULL DEFAULT 0,
    start_date TEXT,
    end_date TEXT,
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    updated_at TEXT NOT NULL DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS journeys (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    description TEXT,
    steps TEXT NOT NULL,
    total_users INTEGER NOT NULL DEFAULT 0,
    conversion_rate REAL NOT NULL DEFAULT 0.0,
    avg_duration_seconds INTEGER NOT NULL DEFAULT 0,
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    updated_at TEXT NOT NULL DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS journey_step_metrics (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    journey_id INTEGER NOT NULL REFERENCES journeys(id) ON DELETE CASCADE,
    step_index INTEGER NOT NULL,
    step_name TEXT NOT NULL,
    users_entered INTEGER NOT NULL DEFAULT 0,
    users_completed INTEGER NOT NULL DEFAULT 0,
    drop_off_rate REAL NOT NULL DEFAULT 0.0,
    avg_time_seconds INTEGER NOT NULL DEFAULT 0
  );
  CREATE INDEX IF NOT EXISTS idx_journey_steps ON journey_step_metrics(journey_id);
`;

export async function initDatabase(customPath?: string): Promise<Database> {
  const SQL = await initSqlJs();
  const resolvedPath = customPath || path.resolve(config.dbPath);
  dbFilePath = resolvedPath;

  let database: Database;
  if (fs.existsSync(resolvedPath)) {
    const buffer = fs.readFileSync(resolvedPath);
    database = new SQL.Database(buffer);
  } else {
    database = new SQL.Database();
  }

  database.run('PRAGMA foreign_keys = ON');
  database.run(SCHEMA);
  db = database;
  return database;
}

export async function createTestDatabase(): Promise<Database> {
  const SQL = await initSqlJs();
  const database = new SQL.Database();
  database.run('PRAGMA foreign_keys = ON');
  database.run(SCHEMA);
  db = database;
  dbFilePath = null;
  return database;
}

export function getDatabase(): Database {
  if (!db) {
    throw new Error('Database not initialized. Call initDatabase() first.');
  }
  return db;
}

export function setDatabase(newDb: Database): void {
  db = newDb;
}

export function saveDatabase(): void {
  if (db && dbFilePath) {
    const data = db.export();
    const buffer = Buffer.from(data);
    fs.writeFileSync(dbFilePath, buffer);
  }
}

export function closeDatabase(): void {
  if (db) {
    if (dbFilePath) {
      saveDatabase();
    }
    db.close();
    db = null;
    dbFilePath = null;
  }
}

// Helper to run a query and get results as an array of objects
export function queryAll<T>(sql: string, params: unknown[] = []): T[] {
  const database = getDatabase();
  const stmt = database.prepare(sql);
  if (params.length > 0) {
    stmt.bind(params);
  }
  const results: T[] = [];
  while (stmt.step()) {
    const row = stmt.getAsObject();
    results.push(row as unknown as T);
  }
  stmt.free();
  return results;
}

// Helper to run a query and get the first result
export function queryOne<T>(sql: string, params: unknown[] = []): T | undefined {
  const results = queryAll<T>(sql, params);
  return results[0];
}

// Helper to run an insert/update/delete and return last insert rowid
export function runSql(sql: string, params: unknown[] = []): number {
  const database = getDatabase();
  database.run(sql, params);
  const result = database.exec('SELECT last_insert_rowid() as id');
  if (result.length > 0 && result[0].values.length > 0) {
    return result[0].values[0][0] as number;
  }
  return 0;
}

// Helper to run a statement that modifies rows and return changes count
export function runModify(sql: string, params: unknown[] = []): number {
  const database = getDatabase();
  database.run(sql, params);
  const result = database.exec('SELECT changes() as cnt');
  if (result.length > 0 && result[0].values.length > 0) {
    return result[0].values[0][0] as number;
  }
  return 0;
}
