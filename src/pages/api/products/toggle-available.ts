import type { APIRoute } from "astro";
import { getSession } from "../../../lib/auth/session.ts";
import { updateProduct } from "../../../lib/repositories/products.ts";

export const POST: APIRoute = async ({ request, cookies, redirect }) => {
  const session = await getSession(cookies);
  if (!session) return redirect("/admin/login");

  const data = await request.formData();
  const id = parseInt(data.get("id")?.toString() ?? "0");
  const value = data.get("value")?.toString() === "1";

  if (!id) return redirect("/admin/products?flash=error");

  updateProduct(id, { is_available: value });
  return redirect("/admin/products");
};
