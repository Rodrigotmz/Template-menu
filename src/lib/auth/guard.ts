/**
 * requireAuth — call at the top of any admin .astro page.
 *
 * Usage:
 *   const session = await requireAuth(Astro.cookies, Astro.redirect);
 *
 * Redirects to /admin/login if no valid session is found.
 * Returns the session payload if authenticated.
 */

import { getSession } from "./session.ts";
import type { AstroCookies } from "astro";
import type { SessionPayload } from "../../types/index.ts";

type RedirectFn = (path: string, status?: number) => Response;

export async function requireAuth(
  cookies: AstroCookies,
  redirect: RedirectFn
): Promise<SessionPayload | Response> {
  const session = await getSession(cookies);
  if (!session) {
    return redirect("/admin/login");
  }
  return session;
}
