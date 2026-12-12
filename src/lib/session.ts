import crypto from "crypto";
import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";

export const SESSION_COOKIE_NAME = "sinchi_session";

const SESSION_SECRET =
  process.env.AUTH_SESSION_SECRET || "sinchi-global-enterprises-session-secret-2026";

export function signSessionToken(customerId: string): string {
  const payload = Buffer.from(
    JSON.stringify({ cid: customerId, iat: Date.now() })
  ).toString("base64url");
  const sig = crypto
    .createHmac("sha256", SESSION_SECRET)
    .update(payload)
    .digest("base64url");
  return `${payload}.${sig}`;
}

export function verifySessionToken(token: string | undefined): string | null {
  if (!token) return null;
  const parts = token.split(".");
  if (parts.length !== 2) return null;
  const [payload, sig] = parts;
  const expectedSig = crypto
    .createHmac("sha256", SESSION_SECRET)
    .update(payload)
    .digest("base64url");

  try {
    const a = Buffer.from(sig);
    const b = Buffer.from(expectedSig);
    if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
      return null;
    }
    const parsed = JSON.parse(Buffer.from(payload, "base64url").toString("utf8"));
    return typeof parsed.cid === "string" ? parsed.cid : null;
  } catch {
    return null;
  }
}

export async function getSessionCustomerId(): Promise<string | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  return verifySessionToken(token);
}

export function attachSessionCookie(
  res: NextResponse,
  customerId: string,
  req?: NextRequest
) {
  const token = signSessionToken(customerId);
  const proto =
    req?.headers.get("x-forwarded-proto") ||
    req?.nextUrl?.protocol?.replace(":", "") ||
    "http";
  const isHttps = proto === "https";
  res.cookies.set(SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: isHttps ? "none" : "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 30, // 30 days
    secure: isHttps,
  });
}
