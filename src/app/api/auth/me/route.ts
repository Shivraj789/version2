import { NextRequest, NextResponse } from "next/server";
import {
  findCustomerByIdAsync,
  getOrdersForCustomerAsync,
  updateCustomerRecordAsync,
} from "@/db/repositories/customersRepo";
import { getSessionCustomerId, SESSION_COOKIE_NAME } from "@/lib/session";

export async function GET() {
  const cid = await getSessionCustomerId();
  if (!cid) {
    return NextResponse.json({ customer: null, orders: [] });
  }
  const customer = await findCustomerByIdAsync(cid);
  if (!customer) {
    return NextResponse.json({ customer: null, orders: [] });
  }
  const orders = await getOrdersForCustomerAsync(customer);
  return NextResponse.json({ customer, orders });
}

export async function PATCH(req: NextRequest) {
  const cid = await getSessionCustomerId();
  if (!cid) {
    return NextResponse.json({ error: "Please sign in first" }, { status: 401 });
  }
  const body = await req.json();
  const updated = await updateCustomerRecordAsync(cid, {
    name: body.name,
    phone: body.phone,
    addresses: body.addresses,
    addAddress: body.addAddress,
    removeAddressIndex: body.removeAddressIndex,
    wishlist: body.wishlist,
  });
  if (!updated) {
    return NextResponse.json({ error: "Account not found" }, { status: 404 });
  }
  const orders = await getOrdersForCustomerAsync(updated);
  return NextResponse.json({ customer: updated, orders });
}

export async function DELETE() {
  const res = NextResponse.json({ signedOut: true });
  res.cookies.delete(SESSION_COOKIE_NAME);
  return res;
}
