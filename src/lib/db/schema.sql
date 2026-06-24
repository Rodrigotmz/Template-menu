-- Café Aurora — Database Schema
-- Compatible with SQLite (local) and LibSQL/Turso (production)

PRAGMA journal_mode = WAL;
PRAGMA foreign_keys = ON;

-- ─── Restaurant Settings ──────────────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS restaurant_settings (
  id              INTEGER PRIMARY KEY DEFAULT 1,
  name            TEXT    NOT NULL DEFAULT '',
  description     TEXT    NOT NULL DEFAULT '',
  logo_url        TEXT    NOT NULL DEFAULT '',
  address         TEXT    NOT NULL DEFAULT '',
  phone           TEXT    NOT NULL DEFAULT '',
  whatsapp        TEXT    NOT NULL DEFAULT '',
  schedule        TEXT    NOT NULL DEFAULT '',
  primary_color   TEXT    NOT NULL DEFAULT '#1a1a1a',
  secondary_color TEXT    NOT NULL DEFAULT '#f5f5f5',
  accent_color    TEXT    NOT NULL DEFAULT '#c8a96e'
);

-- Ensure exactly one settings row always exists
INSERT OR IGNORE INTO restaurant_settings (id) VALUES (1);

-- ─── Categories ───────────────────────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS categories (
  id         INTEGER  PRIMARY KEY AUTOINCREMENT,
  name       TEXT     NOT NULL,
  description TEXT    NOT NULL DEFAULT '',
  sort_order INTEGER  NOT NULL DEFAULT 0,
  is_visible INTEGER  NOT NULL DEFAULT 1,
  created_at TEXT     NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT     NOT NULL DEFAULT (datetime('now'))
);

-- ─── Products ─────────────────────────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS products (
  id           INTEGER  PRIMARY KEY AUTOINCREMENT,
  category_id  INTEGER  NOT NULL REFERENCES categories(id) ON DELETE CASCADE,
  name         TEXT     NOT NULL,
  description  TEXT     NOT NULL DEFAULT '',
  price        REAL     NOT NULL DEFAULT 0,
  image_url    TEXT     NOT NULL DEFAULT '',
  is_available INTEGER  NOT NULL DEFAULT 1,
  is_visible   INTEGER  NOT NULL DEFAULT 1,
  sort_order   INTEGER  NOT NULL DEFAULT 0,
  created_at   TEXT     NOT NULL DEFAULT (datetime('now')),
  updated_at   TEXT     NOT NULL DEFAULT (datetime('now'))
);

-- ─── Admin ────────────────────────────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS admin (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  username      TEXT    NOT NULL UNIQUE,
  password_hash TEXT    NOT NULL
);
