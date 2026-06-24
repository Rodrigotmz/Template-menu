/**
 * Database client module.
 *
 * Exports a single `db` instance backed by better-sqlite3 (local development).
 *
 * Migration path to LibSQL/Turso:
 *   1. Install @libsql/client
 *   2. Replace the better-sqlite3 import and Database construction below
 *      with createClient({ url, authToken }) from @libsql/client
 *   3. Update all repository calls from synchronous to async (add await)
 *   4. Remove DATABASE_PATH env var; add TURSO_DATABASE_URL + TURSO_AUTH_TOKEN
 *
 * All SQL logic lives in repository modules — this file stays minimal.
 */

import Database from "better-sqlite3";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";

const DATABASE_PATH = process.env["DATABASE_PATH"] ?? "./database.sqlite";

let instance: Database.Database | null = null;

function applySchema(target: Database.Database): void {
  const schemaPath = resolve(process.cwd(), "src/lib/db/schema.sql");
  const schema = readFileSync(schemaPath, "utf-8");
  target.exec(schema);
}

function getDb(): Database.Database {
  if (instance) return instance;

  instance = new Database(DATABASE_PATH);

  // Performance and safety pragmas
  instance.pragma("journal_mode = WAL");
  instance.pragma("foreign_keys = ON");
  applySchema(instance);

  return instance;
}

export const db = getDb();

/**
 * Run the schema SQL file against the current database connection.
 * Called by the init script; safe to call multiple times (uses IF NOT EXISTS).
 */
export function runSchema(): void {
  applySchema(getDb());
}
