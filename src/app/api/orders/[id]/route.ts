import { NextRequest, NextResponse } from "next/server";
import {
  getOrderByIdAsync,
  updateOrderStatusAsync,
} from "@/db/repositories/ordersRepo";

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const order = await getOrderByIdAsync(decodeURIComponent(id));
  if (!order) {
    return NextResponse.json(
      { error: `No order found matching ID or AWB "${id}"` },
      { status: 404 }
    );
  }
  return NextResponse.json({ order });
}

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const body = await req.json();
    const updated = await updateOrderStatusAsync(
      decodeURIComponent(id),
      body,
      body.actor || "Admin"
    );
    if (!updated) {
      return NextResponse.json({ error: "Order not found" }, { status: 404 });
    }
    return NextResponse.json({ order: updated });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Update failed" },
      { status: 500 }
    );
  }
}
