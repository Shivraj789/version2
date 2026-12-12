import { generateNextOrderId, readDatabase, updateDatabase } from "../database";
import {
  getSupabaseCoupons,
  getSupabaseOrderById,
  getSupabaseOrders,
  getSupabaseProductById,
  syncActivityLogToSupabase,
  syncCouponToSupabase,
  syncCustomerToSupabase,
  syncOrderToSupabase,
  syncProductToSupabase,
  getSupabaseCustomerByEmail,
  getSupabaseCustomerById,
} from "../supabase";
import { Order, OrderItem, OrderStatus, PaymentMethod, DeliveryAddress, OrderSource } from "@/types/ecommerce";

export interface CreateOrderInput {
  customerId?: string;
  customerName: string;
  customerPhone: string;
  customerEmail: string;
  deliveryAddress: DeliveryAddress;
  saveAddressToAccount?: boolean;
  items: OrderItem[];
  couponCode?: string;
  discountAmount: number;
  shippingCharge: number;
  paymentMethod: PaymentMethod;
  transactionId: string;
  advancePaidAmount?: number;
  codRemainingAmount?: number;
  razorpayOrderId?: string;
  razorpayPaymentId?: string;
  orderSource?: OrderSource;
  notes?: string;
}

function filterOrders(source: Order[], query?: string): Order[] {
  if (!query) return source;
  const q = query.trim().toLowerCase();
  return source.filter(
    (o) =>
      o.orderId.toLowerCase().includes(q) ||
      o.awbNumber.toLowerCase().includes(q) ||
      o.customerPhone.toLowerCase().includes(q) ||
      o.customerName.toLowerCase().includes(q) ||
      o.transactionId.toLowerCase().includes(q)
  );
}

export function listOrders(query?: string): Order[] {
  const db = readDatabase();
  return filterOrders(db.orders, query);
}

export async function listOrdersAsync(query?: string): Promise<Order[]> {
  const supabaseOrders = await getSupabaseOrders();
  if (supabaseOrders) {
    return filterOrders(supabaseOrders, query);
  }
  return listOrders(query);
}

export function getOrderById(orderIdOrAwb: string): Order | undefined {
  const db = readDatabase();
  const q = orderIdOrAwb.trim().toLowerCase();
  return db.orders.find(
    (o) =>
      o.orderId.toLowerCase() === q ||
      o.awbNumber.toLowerCase() === q ||
      o.transactionId.toLowerCase() === q
  );
}

export async function getOrderByIdAsync(orderIdOrAwb: string): Promise<Order | undefined> {
  const supabaseOrder = await getSupabaseOrderById(orderIdOrAwb);
  if (supabaseOrder) return supabaseOrder;
  return getOrderById(orderIdOrAwb);
}

function buildOrderAndApplyLocal(input: CreateOrderInput, explicitOrderId?: string): {
  createdOrder: Order;
  updatedProducts: { id: string }[];
  updatedCouponCode?: string;
} {
  let createdOrder!: Order;
  const updatedProductIds = new Set<string>();
  let updatedCouponCode: string | undefined;

  updateDatabase((db) => {
    const orderId = explicitOrderId || generateNextOrderId(db);
    const now = new Date().toISOString();
    const subtotal = input.items.reduce((acc, item) => acc + item.unitPrice * item.quantity, 0);
    const gstAmount = Math.round(
      input.items.reduce(
        (acc, item) =>
          acc + (item.unitPrice * item.quantity * item.gstRate) / (100 + item.gstRate),
        0
      )
    );
    const totalAmount = Math.max(0, subtotal - input.discountAmount + input.shippingCharge);
    const isQR = input.paymentMethod === "UPI QR (PhonePe)";
    const isCodAdvance = input.paymentMethod === "Cash on Delivery (₹80 Advance)";
    const isCOD = input.paymentMethod === "Cash on Delivery" || isCodAdvance;

    const advancePaid = isCodAdvance
      ? input.advancePaidAmount ?? Math.min(80, totalAmount)
      : isCOD
      ? 0
      : totalAmount;
    const codRemaining = isCodAdvance
      ? Math.max(0, totalAmount - advancePaid)
      : isCOD
      ? totalAmount
      : 0;

    const expectedDate = new Date(Date.now() + 4 * 24 * 60 * 60 * 1000)
      .toISOString()
      .slice(0, 10);

    const awbRandom = `SGE${Math.floor(10000000 + Math.random() * 89999999)}IN`;

    createdOrder = {
      orderId,
      customerId: input.customerId || `CUST-${Date.now().toString().slice(-4)}`,
      customerName: input.customerName,
      customerPhone: input.customerPhone,
      customerEmail: input.customerEmail,
      deliveryAddress: input.deliveryAddress,
      items: input.items,
      subtotal,
      discountAmount: input.discountAmount,
      couponCode: input.couponCode,
      shippingCharge: input.shippingCharge,
      gstAmount,
      totalAmount,
      paymentMethod: input.paymentMethod,
      paymentStatus: isCodAdvance
        ? "COD Advance Paid"
        : isCOD
        ? "COD Pending"
        : isQR
        ? "Pending Verification"
        : "Paid",
      transactionId: input.transactionId || (isCOD ? "COD-COLLECT" : `TXN-${Date.now()}`),
      advancePaidAmount: advancePaid,
      codRemainingAmount: codRemaining,
      razorpayOrderId: input.razorpayOrderId,
      razorpayPaymentId: input.razorpayPaymentId,
      orderSource: input.orderSource || "Sinchi.shop",
      shippingPartner: "Shiprocket Priority (Delhivery)",
      awbNumber: awbRandom,
      expectedDeliveryDate: expectedDate,
      status: isCOD ? "Confirmed" : "Pending",
      timeline: [
        {
          status: "Order Placed",
          description: isCodAdvance
            ? `COD order confirmed! ₹${advancePaid} advance verified via Razorpay (${input.transactionId}). Remaining ₹${codRemaining} payable on delivery.`
            : isQR
            ? `Order created with PhonePe QR UTR/Ref: ${input.transactionId}`
            : isCOD
            ? "Cash on Delivery order confirmed"
            : `Online payment received via Razorpay (${input.transactionId})`,
          location: "Sinchi.shop Checkout",
          timestamp: now,
        },
      ],
      notes: input.notes,
      createdAt: now,
      updatedAt: now,
    };

    for (const item of input.items) {
      const prod = db.products.find(
        (p) => p.id === item.productId || p.skuId === item.skuId
      );
      if (prod) {
        prod.stockQuantity = Math.max(0, prod.stockQuantity - item.quantity);
        if (prod.stockQuantity === 0) {
          prod.status = "out_of_stock";
        }
        updatedProductIds.add(prod.id);
      }
    }

    if (input.couponCode) {
      const coupon = db.coupons.find(
        (c) => c.code.toUpperCase() === input.couponCode?.toUpperCase()
      );
      if (coupon) {
        coupon.usageCount += 1;
        updatedCouponCode = coupon.code;
      }
    }

    db.orders.unshift(createdOrder);

    if (input.saveAddressToAccount) {
      const cust = db.customers.find(
        (c) =>
          (input.customerId && c.id === input.customerId) ||
          c.email.toLowerCase() === input.customerEmail.trim().toLowerCase()
      );
      if (cust) {
        const dup = cust.addresses.some(
          (a) =>
            a.addressLine1.trim().toLowerCase() ===
              input.deliveryAddress.addressLine1.trim().toLowerCase() &&
            a.pincode.trim() === input.deliveryAddress.pincode.trim()
        );
        if (!dup) {
          cust.addresses.unshift(input.deliveryAddress);
        }
        if (!cust.phone && input.customerPhone) {
          cust.phone = input.customerPhone;
        }
      }
    }

    db.activityLogs.unshift({
      id: `LOG-${Date.now()}`,
      actor: input.customerName,
      role: "System",
      action: `New order ${orderId} placed via ${input.paymentMethod} (₹${totalAmount})`,
      targetId: orderId,
      timestamp: now,
    });
  });

  return {
    createdOrder,
    updatedProducts: Array.from(updatedProductIds).map((id) => ({ id })),
    updatedCouponCode,
  };
}

export function createOrder(input: CreateOrderInput): Order {
  const { createdOrder } = buildOrderAndApplyLocal(input);
  syncOrderToSupabase(createdOrder).catch(() => {});
  return createdOrder;
}

export async function createOrderAsync(input: CreateOrderInput): Promise<Order> {
  // Generate unique sequential order ID across existing Supabase orders too
  const existingOrders = await getSupabaseOrders();
  let nextSeq: number | undefined;
  if (existingOrders && existingOrders.length > 0) {
    let maxSeq = 1005;
    for (const o of existingOrders) {
      const match = o.orderId.match(/-(\d+)$/);
      if (match) {
        const n = Number(match[1]);
        if (Number.isFinite(n) && n > maxSeq) maxSeq = n;
      }
    }
    nextSeq = maxSeq + 1;
  }
  const year = new Date().getFullYear();
  const explicitOrderId = nextSeq ? `SGE-${year}-${nextSeq}` : undefined;

  const { createdOrder } = buildOrderAndApplyLocal(input, explicitOrderId);

  const tasks: Promise<unknown>[] = [
    syncOrderToSupabase(createdOrder),
    syncActivityLogToSupabase({
      id: `LOG-${Date.now()}`,
      actor: input.customerName,
      role: "System",
      action: `New order ${createdOrder.orderId} placed via ${input.paymentMethod} (₹${createdOrder.totalAmount})`,
      targetId: createdOrder.orderId,
      timestamp: createdOrder.createdAt,
    }),
  ];

  // Deduct stock in Supabase for each ordered item
  for (const item of input.items) {
    tasks.push(
      (async () => {
        const prod = await getSupabaseProductById(item.productId || item.skuId);
        if (prod) {
          prod.stockQuantity = Math.max(0, prod.stockQuantity - item.quantity);
          if (prod.stockQuantity === 0) prod.status = "out_of_stock";
          await syncProductToSupabase(prod);
        }
      })()
    );
  }

  // Increment coupon usage in Supabase
  if (input.couponCode) {
    tasks.push(
      (async () => {
        const coupons = await getSupabaseCoupons();
        const found = coupons?.find(
          (c) => c.code.toUpperCase() === input.couponCode?.toUpperCase()
        );
        if (found) {
          found.usageCount += 1;
          await syncCouponToSupabase(found);
        }
      })()
    );
  }

  // Sync address to Supabase customer if requested
  if (input.saveAddressToAccount) {
    tasks.push(
      (async () => {
        const cust =
          (input.customerId ? await getSupabaseCustomerById(input.customerId) : null) ||
          (input.customerEmail ? await getSupabaseCustomerByEmail(input.customerEmail) : null);
        if (cust) {
          const dup = cust.addresses.some(
            (a) =>
              a.addressLine1.trim().toLowerCase() ===
                input.deliveryAddress.addressLine1.trim().toLowerCase() &&
              a.pincode.trim() === input.deliveryAddress.pincode.trim()
          );
          if (!dup) {
            cust.addresses.unshift(input.deliveryAddress);
          }
          if (!cust.phone && input.customerPhone) {
            cust.phone = input.customerPhone;
          }
          await syncCustomerToSupabase(cust);
        }
      })()
    );
  }

  await Promise.all(tasks);
  return createdOrder;
}

export function updateOrderStatus(
  orderId: string,
  updates: {
    status?: OrderStatus;
    paymentStatus?: Order["paymentStatus"];
    shippingPartner?: string;
    awbNumber?: string;
    location?: string;
    note?: string;
  },
  actor = "Admin"
): Order | null {
  let updated: Order | null = null;

  updateDatabase((db) => {
    const order = db.orders.find((o) => o.orderId === orderId);
    if (!order) return;

    const now = new Date().toISOString();
    if (updates.status && updates.status !== order.status) {
      order.status = updates.status;
      order.timeline.push({
        status: updates.status,
        description:
          updates.note || `Order status updated to ${updates.status} by ${actor}`,
        location: updates.location || "Sinchi Fulfillment Center",
        timestamp: now,
      });
    }
    if (updates.paymentStatus) {
      order.paymentStatus = updates.paymentStatus;
    }
    if (updates.shippingPartner) {
      order.shippingPartner = updates.shippingPartner;
    }
    if (updates.awbNumber) {
      order.awbNumber = updates.awbNumber;
    }
    order.updatedAt = now;
    updated = order;

    db.activityLogs.unshift({
      id: `LOG-${Date.now()}`,
      actor,
      role: "Order Ops",
      action: `Updated ${orderId}: status=${order.status}, payment=${order.paymentStatus}`,
      targetId: orderId,
      timestamp: now,
    });
  });

  if (updated) {
    syncOrderToSupabase(updated).catch(() => {});
  }
  return updated;
}

export async function updateOrderStatusAsync(
  orderId: string,
  updates: {
    status?: OrderStatus;
    paymentStatus?: Order["paymentStatus"];
    shippingPartner?: string;
    awbNumber?: string;
    location?: string;
    note?: string;
  },
  actor = "Admin"
): Promise<Order | null> {
  const localUpdated = updateOrderStatus(orderId, updates, actor);
  if (localUpdated) {
    await syncOrderToSupabase(localUpdated);
    return localUpdated;
  }

  const supaOrder = await getSupabaseOrderById(orderId);
  if (!supaOrder) return null;

  const now = new Date().toISOString();
  if (updates.status && updates.status !== supaOrder.status) {
    supaOrder.status = updates.status;
    supaOrder.timeline.push({
      status: updates.status,
      description:
        updates.note || `Order status updated to ${updates.status} by ${actor}`,
      location: updates.location || "Sinchi Fulfillment Center",
      timestamp: now,
    });
  }
  if (updates.paymentStatus) supaOrder.paymentStatus = updates.paymentStatus;
  if (updates.shippingPartner) supaOrder.shippingPartner = updates.shippingPartner;
  if (updates.awbNumber) supaOrder.awbNumber = updates.awbNumber;
  supaOrder.updatedAt = now;

  await Promise.all([
    syncOrderToSupabase(supaOrder),
    syncActivityLogToSupabase({
      id: `LOG-${Date.now()}`,
      actor,
      role: "Order Ops",
      action: `Updated ${orderId}: status=${supaOrder.status}, payment=${supaOrder.paymentStatus}`,
      targetId: orderId,
      timestamp: now,
    }),
  ]);
  return supaOrder;
}
