import type { APIRoute } from "astro";
import { getSession } from "../../../lib/auth/session.ts";
import { deleteProduct } from "../../../lib/repositories/products.ts";

export const POST: APIRoute = async ({ request, cookies, redirect }) => {
  const session = await getSession(cookies);
  if (!session) return redirect("/admin/login");

  const data = await request.formData();
  const id = parseInt(data.get("id")?.toString() ?? "0");

  if (!id) return redirect("/admin/products?flash=error");

  try {
    deleteProduct(id);
    return redirect("/admin/products?flash=deleted");
  } catch {
    return redirect("/admin/products?flash=error");
  }
};
