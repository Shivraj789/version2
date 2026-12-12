import { listCouponsAsync } from "@/db/repositories/erpRepo";
import { listProductsAsync } from "@/db/repositories/productsRepo";
import { OrderItem } from "@/types/ecommerce";

export interface AuthoritativePricingResult {
  items: OrderItem[];
  subtotal: number;
  discountAmount: number;
  couponCode?: string;
  shippingCharge: number;
  totalOrderRupees: number;
}

export async function calculateAuthoritativeOrderPricing(
  rawItems: OrderItem[],
  requestedCouponCode?: string
): Promise<AuthoritativePricingResult> {
  const catalog = await listProductsAsync();
  const byId = new Map(catalog.map((p) => [p.id.toLowerCase(), p]));
  const bySku = new Map(catalog.map((p) => [p.skuId.toLowerCase(), p]));

  const items: OrderItem[] = rawItems.map((item) => {
    const qty = Math.max(1, Math.round(Number(item.quantity || 1)));
    const live =
      byId.get(String(item.productId || "").toLowerCase()) ||
      bySku.get(String(item.skuId || "").toLowerCase());

    if (!live) {
      return {
        ...item,
        quantity: qty,
      };
    }

    return {
      ...item,
      productId: live.id,
      skuId: live.skuId,
      name: live.name,
      image: live.images[0] || item.image,
      quantity: qty,
      mrp: live.mrp,
      unitPrice: live.sellingPrice,
      purchasePrice: live.purchasePrice,
      gstRate: live.gstRate,
      hsnCode: live.hsnCode,
    };
  });

  const subtotal = items.reduce((acc, i) => acc + i.unitPrice * i.quantity, 0);
  const shippingCharge = subtotal >= 999 || subtotal === 0 ? 0 : 59;

  let discountAmount = 0;
  let couponCode: string | undefined;

  if (requestedCouponCode && requestedCouponCode.trim()) {
    const coupons = await listCouponsAsync();
    const norm = requestedCouponCode.trim().toUpperCase();
    const coupon = coupons.find((c) => c.code.toUpperCase() === norm && c.active);
    if (coupon && subtotal >= coupon.minOrderAmount) {
      discountAmount =
        coupon.discountType === "percent"
          ? Math.round((subtotal * coupon.value) / 100)
          : coupon.value;
      if (coupon.maxDiscount) {
        discountAmount = Math.min(discountAmount, coupon.maxDiscount);
      }
      discountAmount = Math.min(discountAmount, subtotal);
      couponCode = coupon.code;
    }
  }

  const totalOrderRupees = Math.max(0, subtotal - discountAmount + shippingCharge);

  return {
    items,
    subtotal,
    discountAmount,
    couponCode,
    shippingCharge,
    totalOrderRupees,
  };
}
