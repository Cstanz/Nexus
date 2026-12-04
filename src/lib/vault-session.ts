import { createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";

const COOKIE = "sv_session";
const lifetime = 60 * 60 * 12;
function signature(payload: string) {
  const secret = process.env.SESSION_SECRET;
  if (!secret) throw new Error("SESSION_SECRET is not configured");
  return createHmac("sha256", secret).update(payload).digest("hex");
}
export function createSession() {
  const payload = `${Date.now() + lifetime * 1000}`;
  return `${payload}.${signature(payload)}`;
}
export function isValidSession(value?: string) {
  if (!value) return false;
  const [expires, supplied] = value.split(".");
  if (!expires || !supplied || !/^\d+$/.test(expires) || Number(expires) < Date.now()) return false;
  try {
    const expected = signature(expires);
    return supplied.length === expected.length && timingSafeEqual(Buffer.from(supplied), Buffer.from(expected));
  } catch { return false; }
}
export async function hasVaultSession() {
  return isValidSession((await cookies()).get(COOKIE)?.value);
}
export const sessionCookie = COOKIE;
export const sessionLifetime = lifetime;
