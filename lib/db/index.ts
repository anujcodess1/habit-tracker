import { DatabaseSync } from 'node:sqlite';
import path from 'node:path';
import fs from 'node:fs';

let dbInstance: DatabaseSync | null = null;

export function getDb(): DatabaseSync {
  if (dbInstance) return dbInstance;

  const dataDir = path.join(process.cwd(), 'data');
  if (!fs.existsSync(dataDir)) {
    fs.mkdirSync(dataDir, { recursive: true });
  }

  const dbPath = path.join(dataDir, 'habitflow.db');
  const db = new DatabaseSync(dbPath);

  // Enable WAL mode & foreign keys
  db.exec('PRAGMA journal_mode = WAL;');
  db.exec('PRAGMA foreign_keys = ON;');

  // Initialize SQL Schema
  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      email TEXT UNIQUE NOT NULL,
      password_hash TEXT NOT NULL,
      created_at TEXT DEFAULT (datetime('now')) NOT NULL
    );

    CREATE TABLE IF NOT EXISTS profiles (
      id TEXT PRIMARY KEY,
      user_id TEXT UNIQUE NOT NULL,
      email TEXT,
      username TEXT UNIQUE,
      full_name TEXT,
      avatar_url TEXT,
      bio TEXT,
      timezone TEXT DEFAULT 'UTC',
      date_of_birth TEXT,
      created_at TEXT DEFAULT (datetime('now')) NOT NULL,
      updated_at TEXT DEFAULT (datetime('now')) NOT NULL,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS user_settings (
      user_id TEXT PRIMARY KEY,
      theme TEXT DEFAULT 'system',
      timezone TEXT DEFAULT 'UTC',
      week_start TEXT DEFAULT 'monday',
      date_format TEXT DEFAULT 'YYYY-MM-DD',
      email_notifications INTEGER DEFAULT 1,
      habit_reminders INTEGER DEFAULT 1,
      weekly_summary INTEGER DEFAULT 1,
      streak_reminders INTEGER DEFAULT 1,
      created_at TEXT DEFAULT (datetime('now')) NOT NULL,
      updated_at TEXT DEFAULT (datetime('now')) NOT NULL,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS habits (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      name TEXT NOT NULL,
      description TEXT,
      icon TEXT DEFAULT 'Sparkles' NOT NULL,
      color TEXT DEFAULT '#6366f1' NOT NULL,
      category TEXT DEFAULT 'Personal' NOT NULL,
      habit_type TEXT DEFAULT 'boolean' NOT NULL,
      target_value REAL DEFAULT 1 NOT NULL,
      target_unit TEXT DEFAULT 'times' NOT NULL,
      frequency TEXT DEFAULT 'daily' NOT NULL,
      schedule TEXT DEFAULT '["mon","tue","wed","thu","fri","sat","sun"]' NOT NULL,
      target_days_per_week INTEGER DEFAULT 7,
      start_date TEXT NOT NULL,
      end_date TEXT,
      target_completions INTEGER,
      reminder_enabled INTEGER DEFAULT 0 NOT NULL,
      reminder_time TEXT,
      archived INTEGER DEFAULT 0 NOT NULL,
      position INTEGER DEFAULT 0 NOT NULL,
      created_at TEXT DEFAULT (datetime('now')) NOT NULL,
      updated_at TEXT DEFAULT (datetime('now')) NOT NULL,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS habit_completions (
      id TEXT PRIMARY KEY,
      habit_id TEXT NOT NULL,
      user_id TEXT NOT NULL,
      completed_date TEXT NOT NULL,
      value REAL DEFAULT 1 NOT NULL,
      notes TEXT,
      completed_at TEXT DEFAULT (datetime('now')) NOT NULL,
      UNIQUE(habit_id, completed_date),
      FOREIGN KEY (habit_id) REFERENCES habits(id) ON DELETE CASCADE,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE INDEX IF NOT EXISTS idx_habits_user ON habits(user_id);
    CREATE INDEX IF NOT EXISTS idx_completions_user ON habit_completions(user_id);
    CREATE INDEX IF NOT EXISTS idx_completions_habit ON habit_completions(habit_id);
    CREATE INDEX IF NOT EXISTS idx_completions_date ON habit_completions(user_id, completed_date);
  `);

  dbInstance = db;
  return dbInstance;
}
