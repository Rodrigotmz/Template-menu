import type { APIRoute } from "astro";
import { getSession } from "../../../lib/auth/session.ts";
import { updateCategory } from "../../../lib/repositories/categories.ts";

export const POST: APIRoute = async ({ request, cookies, redirect }) => {
  const session = await getSession(cookies);
  if (!session) return redirect("/admin/login");

  const data = await request.formData();
  const id = parseInt(data.get("id")?.toString() ?? "0");
  const value = data.get("value")?.toString() === "1";

  if (!id) return redirect("/admin/categories?flash=error");

  updateCategory(id, { is_visible: value });
  return redirect("/admin/categories");
};
