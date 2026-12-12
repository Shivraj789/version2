import { NextRequest, NextResponse } from "next/server";
import {
  ADMIN_COOKIE_NAME,
  attachAdminCookie,
  getAdminSession,
  verifyAdminCredentials,
} from "@/lib/adminAuth";
import { updateDatabase } from "@/db/database";
import { syncActivityLogToSupabase } from "@/db/supabase";

export async function GET() {
  const session = await getAdminSession();
  return NextResponse.json({
    authenticated: Boolean(session),
    email: session?.email || null,
  });
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const email = String(body.email || "").trim();
    const password = String(body.password || "");

    if (!email || !password) {
      return NextResponse.json(
        { error: "Admin email and password are required" },
        { status: 400 }
      );
    }

    if (!verifyAdminCredentials(email, password)) {
      return NextResponse.json(
        { error: "Invalid admin email or password" },
        { status: 401 }
      );
    }

    const normEmail = email.toLowerCase();
    const log = {
      id: `LOG-${Date.now()}`,
      actor: normEmail,
      role: "Super Admin" as const,
      action: "Admin signed in to /admin ERP portal",
      targetId: "ADMIN-PORTAL",
      timestamp: new Date().toISOString(),
    };
    updateDatabase((db) => {
      db.activityLogs.unshift(log);
    });
    syncActivityLogToSupabase(log).catch(() => {});

    const res = NextResponse.json({ authenticated: true, email: normEmail });
    attachAdminCookie(res, normEmail, req);
    return res;
  } catch {
    return NextResponse.json({ error: "Admin authentication failed" }, { status: 500 });
  }
}

export async function DELETE() {
  const res = NextResponse.json({ authenticated: false });
  res.cookies.delete(ADMIN_COOKIE_NAME);
  return res;
}
