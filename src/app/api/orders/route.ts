import { NextRequest, NextResponse } from "next/server";
import {
  createOrderAsync,
  CreateOrderInput,
  listOrdersAsync,
} from "@/db/repositories/ordersRepo";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const query = searchParams.get("q") || undefined;
  const orders = await listOrdersAsync(query);
  return NextResponse.json({ orders, total: orders.length });
}

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as CreateOrderInput;
    if (
      !body.customerName ||
      !body.customerPhone ||
      !body.deliveryAddress?.pincode ||
      !body.items?.length
    ) {
      return NextResponse.json(
        { error: "Customer details, delivery address, and cart items are required" },
        { status: 400 }
      );
    }

    const order = await createOrderAsync(body);
    return NextResponse.json({ order }, { status: 201 });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Failed to create order" },
      { status: 500 }
    );
  }
}
