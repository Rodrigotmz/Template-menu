import type { APIRoute } from "astro";
import { getSession } from "../../../lib/auth/session.ts";
import { deleteCategory } from "../../../lib/repositories/categories.ts";

export const POST: APIRoute = async ({ request, cookies, redirect }) => {
  const session = await getSession(cookies);
  if (!session) return redirect("/admin/login");

  const data = await request.formData();
  const id = parseInt(data.get("id")?.toString() ?? "0");

  if (!id) return redirect("/admin/categories?flash=error");

  try {
    deleteCategory(id);
    return redirect("/admin/categories?flash=deleted");
  } catch {
    return redirect("/admin/categories?flash=error");
  }
};
