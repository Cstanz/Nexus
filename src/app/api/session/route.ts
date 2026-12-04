import { createHash, timingSafeEqual } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { createSession, sessionCookie, sessionLifetime } from "@/lib/vault-session";

function matchesPin(supplied: string, expected: string) {
  const suppliedDigest = createHash("sha256").update(supplied).digest();
  const expectedDigest = createHash("sha256").update(expected).digest();
  return timingSafeEqual(suppliedDigest, expectedDigest);
}

export async function POST(request: NextRequest) {
  const expected = process.env.VAULT_PIN;
  if (!expected || !process.env.SESSION_SECRET) return NextResponse.json({ error: "Server vault is not configured" }, { status: 503 });
  const body = await request.json().catch(() => null);
  if (typeof body?.pin !== "string" || !matchesPin(body.pin, expected)) return NextResponse.json({ error: "Kunci tidak cocok" }, { status: 401 });
  const response = NextResponse.json({ ok: true });
  response.cookies.set(sessionCookie, createSession(), { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", path: "/", maxAge: sessionLifetime });
  return response;
}
export async function DELETE() {
  const response = NextResponse.json({ ok: true });
  response.cookies.set(sessionCookie, "", { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", path: "/", maxAge: 0 });
  return response;
}
