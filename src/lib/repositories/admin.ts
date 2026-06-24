import { db } from "../db/client.ts";
import type { AdminUser } from "../../types/index.ts";

export function getAdminByUsername(username: string): AdminUser | null {
  return (
    (db
      .prepare("SELECT id, username, password_hash FROM admin WHERE username = ?")
      .get(username) as AdminUser | undefined) ?? null
  );
}

export function getAdminById(id: number): AdminUser | null {
  return (
    (db
      .prepare("SELECT id, username, password_hash FROM admin WHERE id = ?")
      .get(id) as AdminUser | undefined) ?? null
  );
}

export function createAdmin(username: string, passwordHash: string): AdminUser {
  return db
    .prepare(
      `INSERT INTO admin (username, password_hash)
       VALUES (?, ?)
       RETURNING id, username, password_hash`
    )
    .get(username, passwordHash) as AdminUser;
}

export function updateAdminPassword(id: number, passwordHash: string): void {
  db.prepare("UPDATE admin SET password_hash = ? WHERE id = ?").run(
    passwordHash,
    id
  );
}
