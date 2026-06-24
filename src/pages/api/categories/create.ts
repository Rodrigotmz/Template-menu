import type { APIRoute } from "astro";
import { getSession } from "../../../lib/auth/session.ts";
import { createCategory } from "../../../lib/repositories/categories.ts";

export const POST: APIRoute = async ({ request, cookies, redirect }) => {
  const session = await getSession(cookies);
  if (!session) return redirect("/admin/login");

  const data = await request.formData();
  const name = data.get("name")?.toString().trim() ?? "";
  const description = data.get("description")?.toString().trim() ?? "";
  const sort_order = parseInt(data.get("sort_order")?.toString() ?? "0") || 0;
  const is_visible = data.get("is_visible") === "1";

  if (!name) return redirect("/admin/categories/new?error=required");

  try {
    createCategory({ name, description, sort_order, is_visible });
    return redirect("/admin/categories?flash=created");
  } catch {
    return redirect("/admin/categories/new?error=1");
  }
};
