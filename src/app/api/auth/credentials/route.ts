import { NextRequest, NextResponse } from "next/server";
import {
  getOrdersForCustomerAsync,
  loginWithCredentialsAsync,
  registerWithCredentialsAsync,
  updateCustomerRecordAsync,
} from "@/db/repositories/customersRepo";
import { attachSessionCookie, getSessionCustomerId } from "@/lib/session";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const action = body.action as "login" | "register" | "setPassword";

    if (action === "register") {
      const name = String(body.name || "").trim();
      const email = String(body.email || "").trim();
      const phone = String(body.phone || "").trim();
      const password = String(body.password || "");

      if (!name || !email || password.length < 6) {
        return NextResponse.json(
          { error: "Name, valid email, and password (min 6 characters) are required." },
          { status: 400 }
        );
      }

      const result = await registerWithCredentialsAsync({ name, email, phone, password });
      if (result.error || !result.customer) {
        return NextResponse.json({ error: result.error }, { status: 409 });
      }

      const orders = await getOrdersForCustomerAsync(result.customer);
      const res = NextResponse.json({ customer: result.customer, orders }, { status: 201 });
      attachSessionCookie(res, result.customer.id, req);
      return res;
    }

    if (action === "login") {
      const email = String(body.email || "").trim();
      const password = String(body.password || "");
      if (!email || !password) {
        return NextResponse.json(
          { error: "Email and password are required." },
          { status: 400 }
        );
      }

      const result = await loginWithCredentialsAsync({ email, password });
      if (result.error || !result.customer) {
        return NextResponse.json(
          { error: result.error },
          { status: result.status || 401 }
        );
      }

      const orders = await getOrdersForCustomerAsync(result.customer);
      const res = NextResponse.json({ customer: result.customer, orders });
      attachSessionCookie(res, result.customer.id, req);
      return res;
    }

    if (action === "setPassword") {
      const cid = await getSessionCustomerId();
      if (!cid) {
        return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
      }
      const password = String(body.password || "");
      if (password.length < 6) {
        return NextResponse.json(
          { error: "Password must be at least 6 characters" },
          { status: 400 }
        );
      }
      const updated = await updateCustomerRecordAsync(cid, { newPassword: password });
      if (!updated) {
        return NextResponse.json({ error: "Account not found" }, { status: 404 });
      }
      return NextResponse.json({ customer: updated, message: "Password credential saved!" });
    }

    return NextResponse.json({ error: "Unsupported auth action" }, { status: 400 });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Authentication error" },
      { status: 500 }
    );
  }
}
