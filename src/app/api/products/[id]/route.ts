import { NextRequest, NextResponse } from "next/server";
import { getProductByIdAsync } from "@/db/repositories/productsRepo";

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const product = await getProductByIdAsync(decodeURIComponent(id));
  if (!product) {
    return NextResponse.json({ error: "Product not found" }, { status: 404 });
  }
  return NextResponse.json({ product });
}
