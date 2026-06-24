/**
 * Session management using signed JWTs stored in an HttpOnly cookie.
 *
 * jose is used for signing/verification — no external session store needed.
 * The AUTH_SECRET env var must be at least 32 characters.
 */

import { SignJWT, jwtVerify } from "jose";
import type { AstroCookies } from "astro";
import type { SessionPayload } from "../../types/index.ts";

const COOKIE_NAME = "aurora_session";
const COOKIE_MAX_AGE = 60 * 60 * 24 * 7; // 7 days in seconds

function getSecret(): Uint8Array {
  const secret = process.env["AUTH_SECRET"];
  if (!secret || secret.length < 32) {
    throw new Error(
      "AUTH_SECRET environment variable must be set and at least 32 characters long."
    );
  }
  return new TextEncoder().encode(secret);
}

export async function createSession(
  cookies: AstroCookies,
  payload: SessionPayload
): Promise<void> {
  const token = await new SignJWT({ ...payload })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("7d")
    .sign(getSecret());

  cookies.set(COOKIE_NAME, token, {
    httpOnly: true,
    secure: process.env["NODE_ENV"] === "production",
    sameSite: "lax",
    maxAge: COOKIE_MAX_AGE,
    path: "/",
  });
}

export async function getSession(
  cookies: AstroCookies
): Promise<SessionPayload | null> {
  const token = cookies.get(COOKIE_NAME)?.value;
  if (!token) return null;

  try {
    const { payload } = await jwtVerify(token, getSecret());
    return {
      adminId: payload["adminId"] as number,
      username: payload["username"] as string,
    };
  } catch {
    return null;
  }
}

export function destroySession(cookies: AstroCookies): void {
  cookies.delete(COOKIE_NAME, { path: "/" });
}
