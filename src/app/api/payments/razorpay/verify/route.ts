import crypto from "crypto";
import { NextRequest, NextResponse } from "next/server";
import { createOrderAsync, CreateOrderInput } from "@/db/repositories/ordersRepo";
import { calculateAuthoritativeOrderPricing } from "@/lib/checkoutPricing";

export async function POST(req: NextRequest) {
  try {
    const keySecret = process.env.RAZORPAY_KEY_SECRET;
    const body = await req.json();
    const razorpay_order_id = String(body.razorpay_order_id || "");
    const razorpay_payment_id = String(body.razorpay_payment_id || "");
    const razorpay_signature = String(body.razorpay_signature || "");
    const orderlessFallback = Boolean(body.orderlessFallback);
    const mode = body.mode === "cod_advance" ? "cod_advance" : "full";
    const orderInput = body.orderPayload as CreateOrderInput | undefined;

    if (!razorpay_payment_id || !orderInput || !orderInput.items?.length) {
      return NextResponse.json(
        { error: "Missing Razorpay payment ID or order payload" },
        { status: 400 }
      );
    }

    // Verify HMAC signature whenever an order_id + secret are present
    if (!orderlessFallback && keySecret) {
      if (!razorpay_order_id || !razorpay_signature) {
        return NextResponse.json(
          { error: "Missing Razorpay order ID or signature" },
          { status: 400 }
        );
      }

      const expectedSignature = crypto
        .createHmac("sha256", keySecret)
        .update(`${razorpay_order_id}|${razorpay_payment_id}`)
        .digest("hex");

      const sigBuf = Buffer.from(razorpay_signature, "utf8");
      const expBuf = Buffer.from(expectedSignature, "utf8");
      if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
        return NextResponse.json(
          { verified: false, error: "Invalid Razorpay payment signature" },
          { status: 400 }
        );
      }
    } else if (!razorpay_payment_id.startsWith("pay_")) {
      return NextResponse.json(
        { verified: false, error: "Invalid Razorpay payment ID format" },
        { status: 400 }
      );
    }

    const pricing = await calculateAuthoritativeOrderPricing(
      orderInput.items,
      orderInput.couponCode
    );
    const totalOrderAmount = pricing.totalOrderRupees;
    const isCodAdvance = mode === "cod_advance";
    const advancePaid = isCodAdvance ? Math.min(80, totalOrderAmount) : totalOrderAmount;
    const codRemaining = isCodAdvance ? Math.max(0, totalOrderAmount - advancePaid) : 0;

    const order = await createOrderAsync({
      ...orderInput,
      items: pricing.items,
      couponCode: pricing.couponCode,
      discountAmount: pricing.discountAmount,
      shippingCharge: pricing.shippingCharge,
      paymentMethod: isCodAdvance ? "Cash on Delivery (₹80 Advance)" : "Razorpay / Card",
      transactionId: razorpay_payment_id,
      advancePaidAmount: advancePaid,
      codRemainingAmount: codRemaining,
      razorpayOrderId: razorpay_order_id || undefined,
      razorpayPaymentId: razorpay_payment_id,
    });

    return NextResponse.json({ verified: true, order }, { status: 201 });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Payment verification failed" },
      { status: 500 }
    );
  }
}
