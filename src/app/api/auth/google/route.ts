import { NextRequest, NextResponse } from "next/server";
import {
  GOOGLE_CLIENT_ID,
  getOrdersForCustomerAsync,
  upsertGoogleCustomerAsync,
} from "@/db/repositories/customersRepo";
import { attachSessionCookie } from "@/lib/session";

interface GoogleTokenPayload {
  sub: string;
  email: string;
  email_verified?: boolean | string;
  name?: string;
  picture?: string;
  aud?: string;
  iss?: string;
  exp?: number | string;
}

function decodeJwtPayload(jwt: string): GoogleTokenPayload | null {
  const parts = jwt.split(".");
  if (parts.length !== 3) return null;
  try {
    const json = Buffer.from(parts[1], "base64url").toString("utf8");
    return JSON.parse(json) as GoogleTokenPayload;
  } catch {
    return null;
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const credential = String(body.credential || "").trim();
    const accessToken = String(body.access_token || "").trim();

    if (!credential && !accessToken) {
      return NextResponse.json(
        { error: "Google credential or access_token is required" },
        { status: 400 }
      );
    }

    let payload: GoogleTokenPayload | null = null;

    if (accessToken) {
      const userInfoRes = await fetch("https://www.googleapis.com/oauth2/v3/userinfo", {
        headers: { Authorization: `Bearer ${accessToken}` },
        cache: "no-store",
      });
      if (!userInfoRes.ok) {
        return NextResponse.json(
          { error: "Invalid or expired Google access token" },
          { status: 401 }
        );
      }
      payload = (await userInfoRes.json()) as GoogleTokenPayload;
    } else {
      try {
        const verifyRes = await fetch(
          `https://oauth2.googleapis.com/tokeninfo?id_token=${encodeURIComponent(credential)}`,
          { cache: "no-store" }
        );
        if (verifyRes.ok) {
          payload = (await verifyRes.json()) as GoogleTokenPayload;
        } else {
          return NextResponse.json(
            { error: "Invalid or expired Google ID token" },
            { status: 401 }
          );
        }
      } catch {
        payload = decodeJwtPayload(credential);
      }

      if (payload?.aud && payload.aud !== GOOGLE_CLIENT_ID) {
        return NextResponse.json(
          { error: "Google token audience mismatch for this client ID" },
          { status: 401 }
        );
      }

      if (payload?.exp && Number(payload.exp) * 1000 < Date.now()) {
        return NextResponse.json(
          { error: "Google ID token has expired" },
          { status: 401 }
        );
      }
    }

    if (!payload || !payload.email || !payload.sub) {
      return NextResponse.json(
        { error: "Malformed Google user payload" },
        { status: 400 }
      );
    }

    const { customer, isNew } = await upsertGoogleCustomerAsync({
      sub: payload.sub,
      email: payload.email,
      name: payload.name || payload.email.split("@")[0],
      picture: payload.picture,
    });

    const orders = await getOrdersForCustomerAsync(customer);
    const res = NextResponse.json({ customer, orders, isNew });
    attachSessionCookie(res, customer.id, req);
    return res;
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Google authentication failed" },
      { status: 500 }
    );
  }
}
