import { NextRequest, NextResponse } from "next/server";
import { listCouponsAsync, upsertCouponAsync } from "@/db/repositories/erpRepo";
import { getAdminSession } from "@/lib/adminAuth";
import { Coupon } from "@/types/ecommerce";

export async function GET() {
  const coupons = await listCouponsAsync();
  return NextResponse.json({ coupons });
}

export async function POST(req: NextRequest) {
  const body = await req.json();

  // Mode 1: Validate coupon code for checkout
  if (body.action === "validate") {
    const coupons = await listCouponsAsync();
    const code = String(body.code || "").trim().toUpperCase();
    const subtotal = Number(body.subtotal || 0);
    const coupon = coupons.find(
      (c) => c.code.toUpperCase() === code && c.active
    );
    if (!coupon) {
      return NextResponse.json({ valid: false, error: "Invalid or expired coupon code" }, { status: 404 });
    }
    if (subtotal < coupon.minOrderAmount) {
      return NextResponse.json(
        {
          valid: false,
          error: `Minimum order of ₹${coupon.minOrderAmount} required for ${coupon.code}`,
        },
        { status: 400 }
      );
    }
    let discount =
      coupon.discountType === "percent"
        ? Math.round((subtotal * coupon.value) / 100)
        : coupon.value;
    if (coupon.maxDiscount) {
      discount = Math.min(discount, coupon.maxDiscount);
    }
    return NextResponse.json({ valid: true, coupon, discount });
  }

  // Mode 2: Create/Update coupon from Admin
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Admin authentication required" }, { status: 401 });
  }
  const saved = await upsertCouponAsync(body as Coupon);
  return NextResponse.json({ coupon: saved }, { status: 201 });
}
