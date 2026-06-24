/**
 * POST /api/auth/login
 */
import type { APIRoute } from "astro";
import bcrypt from "bcryptjs";
import { getAdminByUsername } from "../../../lib/repositories/admin.ts";
import { createSession } from "../../../lib/auth/session.ts";

export const POST: APIRoute = async ({ request, cookies, redirect }) => {
  const data = await request.formData();
  const username = (data.get("username") ?? "").toString().trim();
  const password = (data.get("password") ?? "").toString();

  if (!username || !password) {
    return redirect("/admin/login?error=required");
  }

  const admin = getAdminByUsername(username);
  if (!admin) {
    return redirect("/admin/login?error=invalid");
  }

  const valid = await bcrypt.compare(password, admin.password_hash);
  if (!valid) {
    return redirect("/admin/login?error=invalid");
  }

  await createSession(cookies, { adminId: admin.id, username: admin.username });
  return redirect("/admin/products");
};
