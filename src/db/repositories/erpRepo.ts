import { readDatabase, updateDatabase } from "../database";
import { syncPriceBookToProducts } from "./productsRepo";
import {
  getSupabaseActivityLogs,
  getSupabaseCoupons,
  getSupabaseCustomers,
  getSupabaseOrders,
  getSupabaseProducts,
  getSupabasePurchaseOrders,
  getSupabaseReturns,
  getSupabaseSuppliers,
  syncActivityLogToSupabase,
  syncCouponToSupabase,
  syncOrderToSupabase,
  syncProductToSupabase,
  syncPurchaseOrderToSupabase,
  syncReturnToSupabase,
  syncSupplierToSupabase,
} from "../supabase";
import { Coupon, PurchaseOrder, ReturnRequest, Supplier } from "@/types/ecommerce";

export function getErpSnapshot() {
  const db = readDatabase();
  const orders = db.orders;
  const products = db.products;

  const validOrders = orders.filter((o) => o.status !== "Cancelled" && o.status !== "RTO");
  const totalRevenue = validOrders.reduce((s, o) => s + o.totalAmount, 0);
  const totalCost = validOrders.reduce(
    (s, o) =>
      s +
      o.items.reduce((isum, item) => isum + item.purchasePrice * item.quantity, 0),
    0
  );
  const grossProfit = totalRevenue - totalCost;

  const statusCounts = {
    total: orders.length,
    pending: orders.filter((o) => o.status === "Pending").length,
    confirmed: orders.filter((o) => o.status === "Confirmed" || o.status === "Packed").length,
    shipped: orders.filter((o) => o.status === "Shipped" || o.status === "Out for Delivery").length,
    delivered: orders.filter((o) => o.status === "Delivered").length,
    cancelled: orders.filter((o) => o.status === "Cancelled").length,
    returned: orders.filter((o) => o.status === "Returned").length,
    rto: orders.filter((o) => o.status === "RTO").length,
  };

  const lowStockProducts = products.filter(
    (p) => p.stockQuantity <= p.lowStockThreshold
  );

  const pendingRefunds = db.returns.filter(
    (r) => r.approvalStatus !== "Rejected" && r.refundAmount > 0 && !r.refundTransactionId
  ).length;

  return {
    meta: db.meta,
    kpis: {
      totalRevenue,
      grossProfit,
      totalOrders: orders.length,
      totalProducts: products.length,
      totalCustomers: new Set([
        ...db.customers.map((c) => c.email),
        ...orders.map((o) => o.customerEmail),
      ]).size,
      lowStockCount: lowStockProducts.length,
      pendingRefunds,
      statusCounts,
    },
    lowStockProducts,
    returns: db.returns,
    suppliers: db.suppliers,
    purchaseOrders: db.purchaseOrders,
    coupons: db.coupons,
    activityLogs: db.activityLogs.slice(0, 30),
  };
}

export async function getErpSnapshotAsync() {
  const db = readDatabase();
  const [
    supaProducts,
    supaOrders,
    supaReturns,
    supaSuppliers,
    supaPOs,
    supaCoupons,
    supaCustomers,
    supaLogs,
  ] = await Promise.all([
    getSupabaseProducts(),
    getSupabaseOrders(),
    getSupabaseReturns(),
    getSupabaseSuppliers(),
    getSupabasePurchaseOrders(),
    getSupabaseCoupons(),
    getSupabaseCustomers(),
    getSupabaseActivityLogs(),
  ]);

  const products = supaProducts
    ? await syncPriceBookToProducts(supaProducts)
    : db.products;
  const orders = supaOrders || db.orders;
  const returns = supaReturns || db.returns;
  const suppliers = supaSuppliers || db.suppliers;
  const purchaseOrders = supaPOs || db.purchaseOrders;
  const coupons = supaCoupons || db.coupons;
  const customers = supaCustomers || db.customers;
  const activityLogs = supaLogs || db.activityLogs.slice(0, 30);

  const validOrders = orders.filter((o) => o.status !== "Cancelled" && o.status !== "RTO");
  const totalRevenue = validOrders.reduce((s, o) => s + o.totalAmount, 0);
  const totalCost = validOrders.reduce(
    (s, o) =>
      s +
      o.items.reduce((isum, item) => isum + item.purchasePrice * item.quantity, 0),
    0
  );
  const grossProfit = totalRevenue - totalCost;

  const statusCounts = {
    total: orders.length,
    pending: orders.filter((o) => o.status === "Pending").length,
    confirmed: orders.filter((o) => o.status === "Confirmed" || o.status === "Packed").length,
    shipped: orders.filter((o) => o.status === "Shipped" || o.status === "Out for Delivery").length,
    delivered: orders.filter((o) => o.status === "Delivered").length,
    cancelled: orders.filter((o) => o.status === "Cancelled").length,
    returned: orders.filter((o) => o.status === "Returned").length,
    rto: orders.filter((o) => o.status === "RTO").length,
  };

  const lowStockProducts = products.filter(
    (p) => p.stockQuantity <= p.lowStockThreshold
  );

  const pendingRefunds = returns.filter(
    (r) => r.approvalStatus !== "Rejected" && r.refundAmount > 0 && !r.refundTransactionId
  ).length;

  return {
    meta: db.meta,
    kpis: {
      totalRevenue,
      grossProfit,
      totalOrders: orders.length,
      totalProducts: products.length,
      totalCustomers: new Set([
        ...customers.map((c) => c.email),
        ...orders.map((o) => o.customerEmail),
      ]).size,
      lowStockCount: lowStockProducts.length,
      pendingRefunds,
      statusCounts,
    },
    lowStockProducts,
    returns,
    suppliers,
    purchaseOrders,
    coupons,
    activityLogs,
    orders,
    products,
    categories: db.categories,
  };
}

export async function listCouponsAsync(): Promise<Coupon[]> {
  const supa = await getSupabaseCoupons();
  if (supa) return supa;
  return readDatabase().coupons;
}

export async function listReturnsAsync(): Promise<ReturnRequest[]> {
  const supa = await getSupabaseReturns();
  if (supa) return supa;
  return readDatabase().returns;
}

export function createReturnRequest(ret: Omit<ReturnRequest, "returnId" | "requestDate">): ReturnRequest {
  const created: ReturnRequest = {
    ...ret,
    returnId: `RET-${Math.floor(500 + Math.random() * 9000)}`,
    requestDate: new Date().toISOString().slice(0, 10),
  };

  let updatedOrder: ReturnType<typeof readDatabase>["orders"][number] | undefined;

  updateDatabase((db) => {
    db.returns.unshift(created);
    const ord = db.orders.find((o) => o.orderId === ret.orderId);
    if (ord) {
      ord.status = ret.type === "RTO" ? "RTO" : "Returned";
      ord.timeline.push({
        status: `${ret.type} Requested`,
        description: `${ret.type} initiated: ${ret.reason}`,
        location: "Customer Portal",
        timestamp: new Date().toISOString(),
      });
      updatedOrder = ord;
    }
    db.activityLogs.unshift({
      id: `LOG-${Date.now()}`,
      actor: ret.customerName,
      role: "System",
      action: `Created ${ret.type} request ${created.returnId} for ${ret.orderId}`,
      targetId: created.returnId,
      timestamp: new Date().toISOString(),
    });
  });

  syncReturnToSupabase(created).catch(() => {});
  if (updatedOrder) syncOrderToSupabase(updatedOrder).catch(() => {});
  return created;
}

export async function createReturnRequestAsync(
  ret: Omit<ReturnRequest, "returnId" | "requestDate">
): Promise<ReturnRequest> {
  const created = createReturnRequest(ret);
  await syncReturnToSupabase(created);
  return created;
}

export function updateReturnRequest(returnId: string, patch: Partial<ReturnRequest>) {
  let updated: ReturnRequest | null = null;
  updateDatabase((db) => {
    const idx = db.returns.findIndex((r) => r.returnId === returnId);
    if (idx >= 0) {
      db.returns[idx] = { ...db.returns[idx], ...patch };
      updated = db.returns[idx];
      db.activityLogs.unshift({
        id: `LOG-${Date.now()}`,
        actor: "Admin",
        role: "Order Ops",
        action: `Updated return ${returnId} (${updated.approvalStatus})`,
        targetId: returnId,
        timestamp: new Date().toISOString(),
      });
    }
  });
  if (updated) syncReturnToSupabase(updated).catch(() => {});
  return updated;
}

export async function updateReturnRequestAsync(returnId: string, patch: Partial<ReturnRequest>) {
  const local = updateReturnRequest(returnId, patch);
  if (local) {
    await syncReturnToSupabase(local);
    return local;
  }
  const supaReturns = await getSupabaseReturns();
  const found = supaReturns?.find((r) => r.returnId === returnId);
  if (!found) return null;
  const merged = { ...found, ...patch };
  await syncReturnToSupabase(merged);
  return merged;
}

export function addSupplier(supplier: Supplier) {
  updateDatabase((db) => {
    db.suppliers.unshift(supplier);
  });
  syncSupplierToSupabase(supplier).catch(() => {});
  return supplier;
}

export async function addSupplierAsync(supplier: Supplier) {
  addSupplier(supplier);
  await syncSupplierToSupabase(supplier);
  return supplier;
}

export function addPurchaseOrder(po: PurchaseOrder) {
  let updatedProduct: ReturnType<typeof readDatabase>["products"][number] | undefined;
  updateDatabase((db) => {
    db.purchaseOrders.unshift(po);
    if (po.status === "Received") {
      const prod = db.products.find((p) => p.skuId === po.skuId);
      if (prod) {
        prod.stockQuantity += po.quantity;
        prod.status = "active";
        updatedProduct = prod;
      }
    }
  });
  syncPurchaseOrderToSupabase(po).catch(() => {});
  if (updatedProduct) syncProductToSupabase(updatedProduct).catch(() => {});
  return po;
}

export async function addPurchaseOrderAsync(po: PurchaseOrder) {
  addPurchaseOrder(po);
  await syncPurchaseOrderToSupabase(po);
  return po;
}

export function upsertCoupon(coupon: Coupon) {
  updateDatabase((db) => {
    const idx = db.coupons.findIndex(
      (c) => c.code.toUpperCase() === coupon.code.toUpperCase()
    );
    if (idx >= 0) db.coupons[idx] = coupon;
    else db.coupons.unshift(coupon);
  });
  syncCouponToSupabase(coupon).catch(() => {});
  return coupon;
}

export async function upsertCouponAsync(coupon: Coupon) {
  upsertCoupon(coupon);
  await syncCouponToSupabase(coupon);
  return coupon;
}
