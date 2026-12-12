import crypto from "crypto";
import { cookies } from "next/headers";
import { NextRequest, NextResponse } from "next/server";

export const ADMIN_COOKIE_NAME = "sinchi_admin_session";

const ADMIN_EMAIL = (
  process.env.ADMIN_EMAIL || "shivraj92929292@gmail.com"
).toLowerCase();

// Salted scrypt hash of admin credential (stored hashed, never plaintext in source)
const DEFAULT_ADMIN_PASSWORD_HASH =
  "07c322e6a23f9882e366530fc5422984:80ed762809f999c11abfa8dfb5760f6fbddf09f9a0464e6c861d93ed169e7631ad42c27b19881d58abc9d3db4e472d0201ef677bdcd3d8280fe83cca14085be4";

const ADMIN_SESSION_SECRET =
  process.env.ADMIN_SESSION_SECRET ||
  process.env.AUTH_SESSION_SECRET ||
  "sinchi-global-admin-session-secret-2026";

function verifyScryptHash(password: string, storedHash: string): boolean {
  const [salt, keyHex] = storedHash.split(":");
  if (!salt || !keyHex) return false;
  const derived = crypto.scryptSync(password, salt, 64);
  const keyBuf = Buffer.from(keyHex, "hex");
  if (derived.length !== keyBuf.length) return false;
  return crypto.timingSafeEqual(derived, keyBuf);
}

export function verifyAdminCredentials(email: string, password: string): boolean {
  const normEmail = email.trim().toLowerCase();
  if (normEmail !== ADMIN_EMAIL) return false;

  if (process.env.ADMIN_PASSWORD) {
    const a = Buffer.from(password);
    const b = Buffer.from(process.env.ADMIN_PASSWORD);
    return a.length === b.length && crypto.timingSafeEqual(a, b);
  }

  const hashToCheck = process.env.ADMIN_PASSWORD_HASH || DEFAULT_ADMIN_PASSWORD_HASH;
  return verifyScryptHash(password, hashToCheck);
}

export function signAdminToken(email: string): string {
  const payload = Buffer.from(
    JSON.stringify({ role: "admin", email, iat: Date.now() })
  ).toString("base64url");
  const sig = crypto
    .createHmac("sha256", ADMIN_SESSION_SECRET)
    .update(payload)
    .digest("base64url");
  return `${payload}.${sig}`;
}

export function verifyAdminToken(token: string | undefined): { email: string } | null {
  if (!token) return null;
  const parts = token.split(".");
  if (parts.length !== 2) return null;
  const [payload, sig] = parts;
  const expectedSig = crypto
    .createHmac("sha256", ADMIN_SESSION_SECRET)
    .update(payload)
    .digest("base64url");

  try {
    const a = Buffer.from(sig);
    const b = Buffer.from(expectedSig);
    if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
      return null;
    }
    const parsed = JSON.parse(Buffer.from(payload, "base64url").toString("utf8"));
    if (parsed.role === "admin" && typeof parsed.email === "string") {
      return { email: parsed.email };
    }
    return null;
  } catch {
    return null;
  }
}

export async function getAdminSession(): Promise<{ email: string } | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(ADMIN_COOKIE_NAME)?.value;
  return verifyAdminToken(token);
}

export function attachAdminCookie(
  res: NextResponse,
  email: string,
  req?: NextRequest
) {
  const token = signAdminToken(email);
  const proto =
    req?.headers.get("x-forwarded-proto") ||
    req?.nextUrl?.protocol?.replace(":", "") ||
    "http";
  const isHttps = proto === "https";
  res.cookies.set(ADMIN_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: isHttps ? "none" : "lax",
    path: "/",
    maxAge: 60 * 60 * 12, // 12 hours
    secure: isHttps,
  });
}
