import type { APIRoute } from "astro";
import { getSession } from "../../../lib/auth/session.ts";
import { updateSettings } from "../../../lib/repositories/settings.ts";

export const POST: APIRoute = async ({ request, cookies, redirect }) => {
  const session = await getSession(cookies);
  if (!session) return redirect("/admin/login");

  const data = await request.formData();

  const input = {
    name: data.get("name")?.toString().trim() ?? "",
    description: data.get("description")?.toString().trim() ?? "",
    logo_url: data.get("logo_url")?.toString().trim() ?? "",
    address: data.get("address")?.toString().trim() ?? "",
    phone: data.get("phone")?.toString().trim() ?? "",
    whatsapp: data.get("whatsapp")?.toString().trim() ?? "",
    schedule: data.get("schedule")?.toString().trim() ?? "",
    primary_color: data.get("primary_color")?.toString().trim() ?? "#1a1a1a",
    secondary_color: data.get("secondary_color")?.toString().trim() ?? "#faf8f5",
    accent_color: data.get("accent_color")?.toString().trim() ?? "#c8a96e",
  };

  // Validate hex colors
  const hexRe = /^#[0-9A-Fa-f]{6}$/;
  if (!hexRe.test(input.primary_color)) input.primary_color = "#1a1a1a";
  if (!hexRe.test(input.secondary_color)) input.secondary_color = "#faf8f5";
  if (!hexRe.test(input.accent_color)) input.accent_color = "#c8a96e";

  try {
    updateSettings(input);
    return redirect("/admin/settings?flash=saved");
  } catch {
    return redirect("/admin/settings?flash=error");
  }
};
