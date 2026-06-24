import type { APIRoute } from "astro";
import { getSession } from "../../../lib/auth/session.ts";
import { updateProduct } from "../../../lib/repositories/products.ts";

export const POST: APIRoute = async ({ request, cookies, redirect }) => {
  const session = await getSession(cookies);
  if (!session) return redirect("/admin/login");

  const data = await request.formData();
  const id = parseInt(data.get("id")?.toString() ?? "0");
  const name = data.get("name")?.toString().trim() ?? "";
  const category_id = parseInt(data.get("category_id")?.toString() ?? "0");
  const price = parseFloat(data.get("price")?.toString() ?? "0");
  const description = data.get("description")?.toString().trim() ?? "";
  const image_url = data.get("image_url")?.toString().trim() ?? "";
  const sort_order = parseInt(data.get("sort_order")?.toString() ?? "0") || 0;
  const is_available = data.get("is_available") === "1";
  const is_visible = data.get("is_visible") === "1";

  if (!id || !name || !category_id || isNaN(price)) {
    return redirect(`/admin/products/${id}/edit?error=required`);
  }

  try {
    updateProduct(id, { name, category_id, price, description, image_url, sort_order, is_available, is_visible });
    return redirect(`/admin/products/${id}/edit?flash=updated`);
  } catch {
    return redirect(`/admin/products/${id}/edit?error=1`);
  }
};
