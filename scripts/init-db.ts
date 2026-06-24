/**
 * Database initialization script.
 *
 * Creates all tables defined in schema.sql.
 * Safe to run multiple times — uses IF NOT EXISTS.
 *
 * Usage:
 *   npm run db:init
 */

import "dotenv/config";
import { runSchema } from "../src/lib/db/client.ts";

console.log("Initializing database...");

try {
  runSchema();
  console.log("Database initialized successfully.");
  console.log(
    `Database path: ${process.env["DATABASE_PATH"] ?? "./database.sqlite"}`
  );
} catch (error) {
  console.error("Failed to initialize database:", error);
  process.exit(1);
}
