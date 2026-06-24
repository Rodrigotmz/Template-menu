/**
 * GET /api/qr/download — Serve QR code as downloadable PNG
 */
import type { APIRoute } from "astro";
import { getSession } from "../../../lib/auth/session.ts";
import { generateMenuQrBuffer } from "../../../lib/qr/generate.ts";

export const GET: APIRoute = async ({ cookies, redirect }) => {
  const session = await getSession(cookies);
  if (!session) return redirect("/admin/login");

  const siteUrl = process.env["PUBLIC_SITE_URL"] ?? "http://localhost:4321";
  const buffer = await generateMenuQrBuffer(siteUrl);

  return new Response(new Uint8Array(buffer), {
    headers: {
      "Content-Type": "image/png",
      "Content-Disposition": 'attachment; filename="menu-qr.png"',
      "Cache-Control": "no-cache",
    },
  });
};
