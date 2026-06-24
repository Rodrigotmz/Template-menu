/**
 * POST /api/auth/logout
 */
import type { APIRoute } from "astro";
import { destroySession } from "../../../lib/auth/session.ts";

export const POST: APIRoute = ({ cookies, redirect }) => {
  destroySession(cookies);
  return redirect("/admin/login");
};
