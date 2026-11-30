import { get } from "./db";
import { safeEqual, sign } from "./kyc/secret";
import type { User } from "./users";

/**
 * Sample links. The phone shows a sample bill as an image and uploads it by URL, and neither request carries
 * the sign-in token, so the server used to print its default sample patient in US dollars on every phone
 * sample. GET /samples now hands a signed-in person a short-lived token; GET /samples/[key]?t=<token> prints
 * that person's name and currency on the bill instead.
 *
 * Stateless: base64url(JSON { s: "sample", u: userId, e: expiry }) + "." + HMAC (IDENTITY_SECRET), like the
 * recovery find token but signed over "sample:<payload>", so neither token can stand in for the other. A token
 * only renders sample bills for its wallet; it opens nothing else.
 */

export const SAMPLE_LINK_TTL_MS = 2 * 60 * 60_000;

export interface SampleLink {
  token: string;
  /** Unix ms after which the token is refused. */
  expiresAt: number;
}

export function makeSampleLink(userId: string, now = Date.now()): SampleLink {
  const expiresAt = now + SAMPLE_LINK_TTL_MS;
  const payload = Buffer.from(JSON.stringify({ s: "sample", u: userId, e: expiresAt })).toString("base64url");
  return { token: `${payload}.${sign(`sample:${payload}`)}`, expiresAt };
}

/** The user id inside a valid, unexpired sample token, else null. */
export function readSampleLink(token: string, now = Date.now()): string | null {
  const parts = token.split(".");
  if (parts.length !== 2 || !parts[0] || !parts[1]) return null;
  const [payload, mac] = parts;
  try {
    if (!safeEqual(sign(`sample:${payload}`), mac)) return null;
    const { s, u, e } = JSON.parse(Buffer.from(payload, "base64url").toString()) as { s?: unknown; u?: unknown; e?: unknown };
    return s === "sample" && typeof u === "string" && typeof e === "number" && e > now ? u : null;
  } catch {
    return null;
  }
}

/** The open wallet a sample token names, or null (bad, expired, unknown or closed). */
export function sampleLinkUser(token: string, now = Date.now()): User | null {
  const id = readSampleLink(token, now);
  if (!id) return null;
  const user = get<User>("SELECT * FROM users WHERE id = ?", id);
  return user && !user.closed_at ? user : null;
}
