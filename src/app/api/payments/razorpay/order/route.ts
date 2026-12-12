import { NextRequest, NextResponse } from "next/server";
import { calculateAuthoritativeOrderPricing } from "@/lib/checkoutPricing";
import { OrderItem } from "@/types/ecommerce";

const RAZORPAY_KEY_ID =
  process.env.RAZORPAY_KEY_ID ||
  process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID ||
  "rzp_test_TkLJTaqUEW3bxW";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const mode = body.mode === "cod_advance" ? "cod_advance" : "full";
    const items = Array.isArray(body.items) ? (body.items as OrderItem[]) : null;
    const couponCode =
      typeof body.couponCode === "string" ? body.couponCode : undefined;

    let totalOrderRupees = Number(body.totalOrderRupees || 0);
    if (items && items.length > 0) {
      const pricing = await calculateAuthoritativeOrderPricing(items, couponCode);
      totalOrderRupees = pricing.totalOrderRupees;
    }

    if (!Number.isFinite(totalOrderRupees) || totalOrderRupees <= 0) {
      return NextResponse.json(
        { error: "Valid order total is required" },
        { status: 400 }
      );
    }

    // For Cash on Delivery, collect mandatory ₹80 advance token (or full total if <= 80)
    const chargeRupees =
      mode === "cod_advance"
        ? Math.min(80, Math.round(totalOrderRupees))
        : Math.round(totalOrderRupees);
    const amountPaise = chargeRupees * 100;

    const keySecret = process.env.RAZORPAY_KEY_SECRET;

    // If server secret is not yet added in Vercel Env Vars, allow Razorpay Standard Checkout
    // in client-key mode so test/live checkout still opens instead of failing with 500.
    if (!keySecret) {
      return NextResponse.json({
        razorpayOrderId: null,
        orderlessFallback: true,
        amountPaise,
        chargeRupees,
        currency: "INR",
        keyId: RAZORPAY_KEY_ID,
        mode,
      });
    }

    const authHeader = Buffer.from(`${RAZORPAY_KEY_ID}:${keySecret}`).toString("base64");
    const rzpRes = await fetch("https://api.razorpay.com/v1/orders", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Basic ${authHeader}`,
      },
      body: JSON.stringify({
        amount: amountPaise,
        currency: "INR",
        receipt: `sinchi_${mode}_${Date.now()}`,
        notes: {
          mode,
          totalOrderRupees: String(totalOrderRupees),
          advanceRupees: String(chargeRupees),
          business: "Sinchi Global Enterprises",
        },
      }),
    });

    const rzpData = await rzpRes.json();
    if (!rzpRes.ok || !rzpData.id) {
      return NextResponse.json(
        {
          error: rzpData?.error?.description || "Failed to create Razorpay order",
        },
        { status: rzpRes.status || 502 }
      );
    }

    return NextResponse.json({
      razorpayOrderId: rzpData.id,
      orderlessFallback: false,
      amountPaise: rzpData.amount,
      chargeRupees,
      currency: rzpData.currency || "INR",
      keyId: RAZORPAY_KEY_ID,
      mode,
    });
  } catch (error) {
    return NextResponse.json(
      {
        error:
          error instanceof Error ? error.message : "Razorpay order initialization failed",
      },
      { status: 500 }
    );
  }
}
