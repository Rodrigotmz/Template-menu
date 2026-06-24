import type { APIRoute } from "astro";
import { getSession } from "../../../lib/auth/session.ts";
import { updateCategory } from "../../../lib/repositories/categories.ts";

export const POST: APIRoute = async ({ request, cookies, redirect }) => {
  const session = await getSession(cookies);
  if (!session) return redirect("/admin/login");

  const data = await request.formData();
  const id = parseInt(data.get("id")?.toString() ?? "0");
  const name = data.get("name")?.toString().trim() ?? "";
  const description = data.get("description")?.toString().trim() ?? "";
  const sort_order = parseInt(data.get("sort_order")?.toString() ?? "0") || 0;
  const is_visible = data.get("is_visible") === "1";

  if (!id || !name) return redirect(`/admin/categories/${id}/edit?error=required`);

  try {
    updateCategory(id, { name, description, sort_order, is_visible });
    return redirect(`/admin/categories/${id}/edit?flash=updated`);
  } catch {
    return redirect(`/admin/categories/${id}/edit?error=1`);
  }
};
