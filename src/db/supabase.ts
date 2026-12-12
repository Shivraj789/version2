import { createClient, SupabaseClient } from "@supabase/supabase-js";
import { INITIAL_DATABASE } from "./seedData";
import {
  ActivityLog,
  CategorySlug,
  Coupon,
  CustomerAccount,
  DeliveryAddress,
  Order,
  OrderItem,
  OrderSource,
  OrderStatus,
  OrderTimelineEvent,
  PaymentMethod,
  PaymentStatus,
  Product,
  ProductReview,
  PurchaseOrder,
  ReturnRequest,
  Supplier,
} from "@/types/ecommerce";

const SUPABASE_URL =
  process.env.NEXT_PUBLIC_SUPABASE_URL ||
  process.env.SUPABASE_URL ||
  "https://dnctrwgskpwearzwfwbp.supabase.co";

const SUPABASE_KEY =
  process.env.SUPABASE_SERVICE_ROLE_KEY ||
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ||
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
  process.env.SUPABASE_KEY ||
  "sb_publishable_CUjMyXCIkddUSDsGzyye8Q_7Gemiqsv";

let cachedClient: SupabaseClient | null = null;
const seededTables = new Set<string>();

export function getSupabaseClient(): SupabaseClient | null {
  if (!SUPABASE_URL || !SUPABASE_KEY) return null;
  if (!cachedClient) {
    cachedClient = createClient(SUPABASE_URL, SUPABASE_KEY, {
      auth: { persistSession: false, autoRefreshToken: false },
      global: {
        fetch: (input, init) => fetch(input, { ...init, cache: "no-store" }),
      },
    });
  }
  return cachedClient;
}

function isMissingTableError(error: { code?: string; message?: string } | null): boolean {
  if (!error) return false;
  return (
    error.code === "PGRST205" ||
    error.code === "42P01" ||
    Boolean(error.message?.includes("Could not find the table"))
  );
}

// ---------- Product Mappers ----------

interface ProductRow {
  id: string;
  sku_id: string;
  name: string;
  brand: string;
  category: string;
  subcategory: string;
  description: string;
  highlights: string[];
  images: string[];
  video_url?: string | null;
  mrp: number;
  selling_price: number;
  purchase_price: number;
  discount_percent: number;
  gst_rate: number;
  hsn_code: string;
  stock_quantity: number;
  low_stock_threshold: number;
  weight_grams: number;
  dimensions_cm: string;
  colors: string[];
  sizes: string[];
  supplier_id: string;
  supplier_name: string;
  warranty: string;
  return_policy: string;
  status: string;
  badge?: string | null;
  featured: boolean;
  rating: number;
  review_count: number;
  reviews: ProductReview[];
  marketplaces: string[];
  created_at: string;
}

function toProductRow(p: Product): ProductRow {
  return {
    id: p.id,
    sku_id: p.skuId,
    name: p.name,
    brand: p.brand,
    category: p.category,
    subcategory: p.subcategory,
    description: p.description,
    highlights: p.highlights || [],
    images: p.images || [],
    video_url: p.videoUrl || null,
    mrp: Number(p.mrp),
    selling_price: Number(p.sellingPrice),
    purchase_price: Number(p.purchasePrice),
    discount_percent: Number(p.discountPercent),
    gst_rate: Number(p.gstRate),
    hsn_code: p.hsnCode,
    stock_quantity: Number(p.stockQuantity),
    low_stock_threshold: Number(p.lowStockThreshold),
    weight_grams: Number(p.weightGrams),
    dimensions_cm: p.dimensionsCm,
    colors: p.colors || ["Standard"],
    sizes: p.sizes || ["Standard"],
    supplier_id: p.supplierId,
    supplier_name: p.supplierName,
    warranty: p.warranty,
    return_policy: p.returnPolicy,
    status: p.status,
    badge: p.badge || null,
    featured: Boolean(p.featured),
    rating: Number(p.rating),
    review_count: Number(p.reviewCount),
    reviews: p.reviews || [],
    marketplaces: p.marketplaces || ["Sinchi.shop"],
    created_at: p.createdAt || new Date().toISOString(),
  };
}

function fromProductRow(row: ProductRow): Product {
  return {
    id: row.id,
    skuId: row.sku_id,
    name: row.name,
    brand: row.brand,
    category: row.category as CategorySlug,
    subcategory: row.subcategory,
    description: row.description,
    highlights: Array.isArray(row.highlights) ? row.highlights : [],
    images: Array.isArray(row.images) && row.images.length > 0 ? row.images : ["/images/products/merch-lamp.jpg"],
    videoUrl: row.video_url || undefined,
    mrp: Number(row.mrp),
    sellingPrice: Number(row.selling_price),
    purchasePrice: Number(row.purchase_price),
    discountPercent: Number(row.discount_percent),
    gstRate: Number(row.gst_rate),
    hsnCode: row.hsn_code,
    stockQuantity: Number(row.stock_quantity),
    lowStockThreshold: Number(row.low_stock_threshold),
    weightGrams: Number(row.weight_grams),
    dimensionsCm: row.dimensions_cm,
    colors: Array.isArray(row.colors) && row.colors.length > 0 ? row.colors : ["Standard"],
    sizes: Array.isArray(row.sizes) && row.sizes.length > 0 ? row.sizes : ["Standard"],
    supplierId: row.supplier_id,
    supplierName: row.supplier_name,
    warranty: row.warranty,
    returnPolicy: row.return_policy,
    status: (row.status as Product["status"]) || "active",
    badge: (row.badge as Product["badge"]) || undefined,
    featured: Boolean(row.featured),
    rating: Number(row.rating),
    reviewCount: Number(row.review_count),
    reviews: Array.isArray(row.reviews) ? row.reviews : [],
    marketplaces: (Array.isArray(row.marketplaces) ? row.marketplaces : ["Sinchi.shop"]) as Product["marketplaces"],
    createdAt: row.created_at,
  };
}

// ---------- Order Mappers ----------

interface OrderRow {
  order_id: string;
  customer_id: string;
  customer_name: string;
  customer_phone: string;
  customer_email: string;
  delivery_address: DeliveryAddress;
  items: OrderItem[];
  subtotal: number;
  discount_amount: number;
  coupon_code?: string | null;
  shipping_charge: number;
  gst_amount: number;
  total_amount: number;
  payment_method: string;
  payment_status: string;
  transaction_id: string;
  advance_paid_amount?: number | null;
  cod_remaining_amount?: number | null;
  razorpay_order_id?: string | null;
  razorpay_payment_id?: string | null;
  order_source: string;
  shipping_partner: string;
  awb_number: string;
  expected_delivery_date: string;
  status: string;
  timeline: OrderTimelineEvent[];
  notes?: string | null;
  created_at: string;
  updated_at: string;
}

function toOrderRow(o: Order): OrderRow {
  return {
    order_id: o.orderId,
    customer_id: o.customerId,
    customer_name: o.customerName,
    customer_phone: o.customerPhone,
    customer_email: o.customerEmail,
    delivery_address: o.deliveryAddress,
    items: o.items,
    subtotal: Number(o.subtotal),
    discount_amount: Number(o.discountAmount),
    coupon_code: o.couponCode || null,
    shipping_charge: Number(o.shippingCharge),
    gst_amount: Number(o.gstAmount),
    total_amount: Number(o.totalAmount),
    payment_method: o.paymentMethod,
    payment_status: o.paymentStatus,
    transaction_id: o.transactionId,
    advance_paid_amount: o.advancePaidAmount ?? null,
    cod_remaining_amount: o.codRemainingAmount ?? null,
    razorpay_order_id: o.razorpayOrderId || null,
    razorpay_payment_id: o.razorpayPaymentId || null,
    order_source: o.orderSource,
    shipping_partner: o.shippingPartner,
    awb_number: o.awbNumber,
    expected_delivery_date: o.expectedDeliveryDate,
    status: o.status,
    timeline: o.timeline,
    notes: o.notes || null,
    created_at: o.createdAt,
    updated_at: o.updatedAt,
  };
}

function fromOrderRow(row: OrderRow): Order {
  return {
    orderId: row.order_id,
    customerId: row.customer_id,
    customerName: row.customer_name,
    customerPhone: row.customer_phone,
    customerEmail: row.customer_email,
    deliveryAddress: row.delivery_address,
    items: Array.isArray(row.items) ? row.items : [],
    subtotal: Number(row.subtotal),
    discountAmount: Number(row.discount_amount),
    couponCode: row.coupon_code || undefined,
    shippingCharge: Number(row.shipping_charge),
    gstAmount: Number(row.gst_amount),
    totalAmount: Number(row.total_amount),
    paymentMethod: row.payment_method as PaymentMethod,
    paymentStatus: row.payment_status as PaymentStatus,
    transactionId: row.transaction_id,
    advancePaidAmount: row.advance_paid_amount ?? undefined,
    codRemainingAmount: row.cod_remaining_amount ?? undefined,
    razorpayOrderId: row.razorpay_order_id || undefined,
    razorpayPaymentId: row.razorpay_payment_id || undefined,
    orderSource: row.order_source as OrderSource,
    shippingPartner: row.shipping_partner,
    awbNumber: row.awb_number,
    expectedDeliveryDate: row.expected_delivery_date,
    status: row.status as OrderStatus,
    timeline: Array.isArray(row.timeline) ? row.timeline : [],
    notes: row.notes || undefined,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

// ---------- Customer Mappers ----------

interface CustomerRow {
  id: string;
  name: string;
  email: string;
  phone: string;
  auth_provider?: string | null;
  google_sub?: string | null;
  avatar_url?: string | null;
  password_hash?: string | null;
  email_verified: boolean;
  phone_verified: boolean;
  addresses: DeliveryAddress[];
  wishlist: string[];
  created_at: string;
  last_login_at?: string | null;
}

function toCustomerRow(c: CustomerAccount): CustomerRow {
  return {
    id: c.id,
    name: c.name,
    email: c.email,
    phone: c.phone,
    auth_provider: c.authProvider || null,
    google_sub: c.googleSub || null,
    avatar_url: c.avatarUrl || null,
    password_hash: c.passwordHash || null,
    email_verified: Boolean(c.emailVerified),
    phone_verified: Boolean(c.phoneVerified),
    addresses: c.addresses || [],
    wishlist: c.wishlist || [],
    created_at: c.createdAt,
    last_login_at: c.lastLoginAt || null,
  };
}

function fromCustomerRow(row: CustomerRow): CustomerAccount {
  return {
    id: row.id,
    name: row.name,
    email: row.email,
    phone: row.phone,
    authProvider: (row.auth_provider as CustomerAccount["authProvider"]) || undefined,
    googleSub: row.google_sub || undefined,
    avatarUrl: row.avatar_url || undefined,
    passwordHash: row.password_hash || undefined,
    emailVerified: Boolean(row.email_verified),
    phoneVerified: Boolean(row.phone_verified),
    addresses: Array.isArray(row.addresses) ? row.addresses : [],
    wishlist: Array.isArray(row.wishlist) ? row.wishlist : [],
    createdAt: row.created_at,
    lastLoginAt: row.last_login_at || undefined,
  };
}

// ---------- ERP Mappers ----------

interface ReturnRow {
  return_id: string;
  order_id: string;
  sku_id: string;
  product_name: string;
  customer_name: string;
  reason: string;
  type: string;
  request_date: string;
  pickup_status: string;
  approval_status: string;
  replacement_status: string;
  refund_amount: number;
  refund_transaction_id?: string | null;
  customer_images: string[];
}

function toReturnRow(r: ReturnRequest): ReturnRow {
  return {
    return_id: r.returnId,
    order_id: r.orderId,
    sku_id: r.skuId,
    product_name: r.productName,
    customer_name: r.customerName,
    reason: r.reason,
    type: r.type,
    request_date: r.requestDate,
    pickup_status: r.pickupStatus,
    approval_status: r.approvalStatus,
    replacement_status: r.replacementStatus,
    refund_amount: Number(r.refundAmount),
    refund_transaction_id: r.refundTransactionId || null,
    customer_images: r.customerImages || [],
  };
}

function fromReturnRow(row: ReturnRow): ReturnRequest {
  return {
    returnId: row.return_id,
    orderId: row.order_id,
    skuId: row.sku_id,
    productName: row.product_name,
    customerName: row.customer_name,
    reason: row.reason,
    type: row.type as ReturnRequest["type"],
    requestDate: row.request_date,
    pickupStatus: row.pickup_status as ReturnRequest["pickupStatus"],
    approvalStatus: row.approval_status as ReturnRequest["approvalStatus"],
    replacementStatus: row.replacement_status as ReturnRequest["replacementStatus"],
    refundAmount: Number(row.refund_amount),
    refundTransactionId: row.refund_transaction_id || undefined,
    customerImages: Array.isArray(row.customer_images) ? row.customer_images : [],
  };
}

interface SupplierRow {
  id: string;
  name: string;
  contact_person: string;
  phone: string;
  email: string;
  city: string;
  gstin: string;
  categories_supplied: string[];
  total_purchase_value: number;
  last_order_date: string;
}

function toSupplierRow(s: Supplier): SupplierRow {
  return {
    id: s.id,
    name: s.name,
    contact_person: s.contactPerson,
    phone: s.phone,
    email: s.email,
    city: s.city,
    gstin: s.gstin,
    categories_supplied: s.categoriesSupplied || [],
    total_purchase_value: Number(s.totalPurchaseValue),
    last_order_date: s.lastOrderDate,
  };
}

function fromSupplierRow(row: SupplierRow): Supplier {
  return {
    id: row.id,
    name: row.name,
    contactPerson: row.contact_person,
    phone: row.phone,
    email: row.email,
    city: row.city,
    gstin: row.gstin,
    categoriesSupplied: Array.isArray(row.categories_supplied) ? row.categories_supplied : [],
    totalPurchaseValue: Number(row.total_purchase_value),
    lastOrderDate: row.last_order_date,
  };
}

interface PurchaseOrderRow {
  po_id: string;
  supplier_id: string;
  supplier_name: string;
  sku_id: string;
  product_name: string;
  quantity: number;
  unit_cost: number;
  total_cost: number;
  invoice_number: string;
  status: string;
  date: string;
}

function toPurchaseOrderRow(po: PurchaseOrder): PurchaseOrderRow {
  return {
    po_id: po.poId,
    supplier_id: po.supplierId,
    supplier_name: po.supplierName,
    sku_id: po.skuId,
    product_name: po.productName,
    quantity: Number(po.quantity),
    unit_cost: Number(po.unitCost),
    total_cost: Number(po.totalCost),
    invoice_number: po.invoiceNumber,
    status: po.status,
    date: po.date,
  };
}

function fromPurchaseOrderRow(row: PurchaseOrderRow): PurchaseOrder {
  return {
    poId: row.po_id,
    supplierId: row.supplier_id,
    supplierName: row.supplier_name,
    skuId: row.sku_id,
    productName: row.product_name,
    quantity: Number(row.quantity),
    unitCost: Number(row.unit_cost),
    totalCost: Number(row.total_cost),
    invoiceNumber: row.invoice_number,
    status: row.status as PurchaseOrder["status"],
    date: row.date,
  };
}

interface CouponRow {
  code: string;
  description: string;
  discount_type: string;
  value: number;
  min_order_amount: number;
  max_discount?: number | null;
  active: boolean;
  usage_count: number;
  expires_at: string;
}

function toCouponRow(c: Coupon): CouponRow {
  return {
    code: c.code.toUpperCase(),
    description: c.description,
    discount_type: c.discountType,
    value: Number(c.value),
    min_order_amount: Number(c.minOrderAmount),
    max_discount: c.maxDiscount ?? null,
    active: Boolean(c.active),
    usage_count: Number(c.usageCount),
    expires_at: c.expiresAt,
  };
}

function fromCouponRow(row: CouponRow): Coupon {
  return {
    code: row.code,
    description: row.description,
    discountType: row.discount_type as Coupon["discountType"],
    value: Number(row.value),
    minOrderAmount: Number(row.min_order_amount),
    maxDiscount: row.max_discount ?? undefined,
    active: Boolean(row.active),
    usageCount: Number(row.usage_count),
    expiresAt: row.expires_at,
  };
}

interface ActivityLogRow {
  id: string;
  actor: string;
  role: string;
  action: string;
  target_id: string;
  timestamp: string;
}

function toActivityLogRow(l: ActivityLog): ActivityLogRow {
  return {
    id: l.id,
    actor: l.actor,
    role: l.role,
    action: l.action,
    target_id: l.targetId,
    timestamp: l.timestamp,
  };
}

function fromActivityLogRow(row: ActivityLogRow): ActivityLog {
  return {
    id: row.id,
    actor: row.actor,
    role: row.role as ActivityLog["role"],
    action: row.action,
    targetId: row.target_id,
    timestamp: row.timestamp,
  };
}

// ---------- Products CRUD ----------

export async function getSupabaseProducts(): Promise<Product[] | null> {
  const supabase = getSupabaseClient();
  if (!supabase) return null;
  try {
    const { data, error } = await supabase
      .from("products")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) {
      if (isMissingTableError(error)) {
        console.warn("[Supabase] Table 'products' not found yet. Run supabase/schema.sql.");
        return null;
      }
      console.warn("[Supabase] getSupabaseProducts error:", error.message);
      return null;
    }

    if ((!data || data.length === 0) && !seededTables.has("products")) {
      seededTables.add("products");
      const seedRows = INITIAL_DATABASE.products.map(toProductRow);
      const { error: seedError } = await supabase
        .from("products")
        .upsert(seedRows, { onConflict: "id" });
      if (!seedError) {
        return INITIAL_DATABASE.products;
      }
      console.warn("[Supabase] Failed seeding products:", seedError.message);
    }

    return (data as ProductRow[]).map(fromProductRow);
  } catch (err) {
    console.warn("[Supabase] getSupabaseProducts exception:", err);
    return null;
  }
}

export async function getSupabaseProductById(idOrSku: string): Promise<Product | null> {
  const supabase = getSupabaseClient();
  if (!supabase) return null;
  try {
    const { data, error } = await supabase
      .from("products")
      .select("*")
      .or(`id.ilike.${idOrSku},sku_id.ilike.${idOrSku}`)
      .limit(1);

    if (error) {
      if (!isMissingTableError(error)) {
        console.warn("[Supabase] getSupabaseProductById error:", error.message);
      }
      return null;
    }
    if (!data || data.length === 0) return null;
    return fromProductRow(data[0] as ProductRow);
  } catch {
    return null;
  }
}

export async function syncProductToSupabase(
  product: Product
): Promise<{ ok: boolean; error?: string }> {
  const supabase = getSupabaseClient();
  if (!supabase) return { ok: false, error: "Supabase client not configured" };
  try {
    const { error } = await supabase
      .from("products")
      .upsert(toProductRow(product), { onConflict: "id" });
    if (error) {
      console.warn("[Supabase] syncProductToSupabase error:", error.message);
      return { ok: false, error: error.message };
    }
    return { ok: true };
  } catch (err) {
    return { ok: false, error: err instanceof Error ? err.message : "Unknown error" };
  }
}

export async function deleteProductFromSupabase(
  productId: string
): Promise<{ ok: boolean; error?: string }> {
  const supabase = getSupabaseClient();
  if (!supabase) return { ok: false, error: "Supabase client not configured" };
  try {
    const { error } = await supabase.from("products").delete().eq("id", productId);
    if (error) {
      console.warn("[Supabase] deleteProductFromSupabase error:", error.message);
      return { ok: false, error: error.message };
    }
    return { ok: true };
  } catch (err) {
    return { ok: false, error: err instanceof Error ? err.message : "Unknown error" };
  }
}

// ---------- Orders CRUD ----------

export async function getSupabaseOrders(): Promise<Order[] | null> {
  const supabase = getSupabaseClient();
  if (!supabase) return null;
  try {
    const { data, error } = await supabase
      .from("orders")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) {
      if (!isMissingTableError(error)) {
        console.warn("[Supabase] getSupabaseOrders error:", error.message);
      }
      return null;
    }

    if ((!data || data.length === 0) && !seededTables.has("orders")) {
      seededTables.add("orders");
      const seedRows = INITIAL_DATABASE.orders.map(toOrderRow);
      const { error: seedError } = await supabase
        .from("orders")
        .upsert(seedRows, { onConflict: "order_id" });
      if (!seedError) {
        return INITIAL_DATABASE.orders;
      }
    }

    return (data as OrderRow[]).map(fromOrderRow);
  } catch {
    return null;
  }
}

export async function getSupabaseOrderById(orderIdOrAwb: string): Promise<Order | null> {
  const supabase = getSupabaseClient();
  if (!supabase) return null;
  try {
    const q = orderIdOrAwb.trim();
    const { data, error } = await supabase
      .from("orders")
      .select("*")
      .or(`order_id.ilike.${q},awb_number.ilike.${q},transaction_id.ilike.${q}`)
      .limit(1);
    if (error || !data || data.length === 0) return null;
    return fromOrderRow(data[0] as OrderRow);
  } catch {
    return null;
  }
}

export async function syncOrderToSupabase(order: Order): Promise<void> {
  const supabase = getSupabaseClient();
  if (!supabase) return;
  try {
    const { error } = await supabase
      .from("orders")
      .upsert(toOrderRow(order), { onConflict: "order_id" });
    if (error && !isMissingTableError(error)) {
      console.warn("[Supabase] syncOrderToSupabase error:", error.message);
    }
  } catch {}
}

// ---------- Customers CRUD ----------

export async function getSupabaseCustomers(): Promise<CustomerAccount[] | null> {
  const supabase = getSupabaseClient();
  if (!supabase) return null;
  try {
    const { data, error } = await supabase
      .from("customers")
      .select("*")
      .order("created_at", { ascending: false });
    if (error) return null;

    if ((!data || data.length === 0) && !seededTables.has("customers")) {
      seededTables.add("customers");
      if (INITIAL_DATABASE.customers.length > 0) {
        await supabase
          .from("customers")
          .upsert(INITIAL_DATABASE.customers.map(toCustomerRow), { onConflict: "id" });
        return INITIAL_DATABASE.customers;
      }
    }
    return (data as CustomerRow[]).map(fromCustomerRow);
  } catch {
    return null;
  }
}

export async function getSupabaseCustomerById(id: string): Promise<CustomerAccount | null> {
  const supabase = getSupabaseClient();
  if (!supabase) return null;
  try {
    const { data, error } = await supabase
      .from("customers")
      .select("*")
      .eq("id", id)
      .limit(1);
    if (error || !data || data.length === 0) return null;
    return fromCustomerRow(data[0] as CustomerRow);
  } catch {
    return null;
  }
}

export async function getSupabaseCustomerByEmail(email: string): Promise<CustomerAccount | null> {
  const supabase = getSupabaseClient();
  if (!supabase) return null;
  try {
    const { data, error } = await supabase
      .from("customers")
      .select("*")
      .ilike("email", email.trim())
      .limit(1);
    if (error || !data || data.length === 0) return null;
    return fromCustomerRow(data[0] as CustomerRow);
  } catch {
    return null;
  }
}

export async function syncCustomerToSupabase(customer: CustomerAccount): Promise<void> {
  const supabase = getSupabaseClient();
  if (!supabase) return;
  try {
    const { error } = await supabase
      .from("customers")
      .upsert(toCustomerRow(customer), { onConflict: "id" });
    if (error && !isMissingTableError(error)) {
      console.warn("[Supabase] syncCustomerToSupabase error:", error.message);
    }
  } catch {}
}

// ---------- ERP Collections (Returns, Suppliers, POs, Coupons, Activity Logs) ----------

export async function getSupabaseReturns(): Promise<ReturnRequest[] | null> {
  const supabase = getSupabaseClient();
  if (!supabase) return null;
  try {
    const { data, error } = await supabase.from("returns").select("*");
    if (error) return null;
    if ((!data || data.length === 0) && !seededTables.has("returns")) {
      seededTables.add("returns");
      if (INITIAL_DATABASE.returns.length > 0) {
        await supabase
          .from("returns")
          .upsert(INITIAL_DATABASE.returns.map(toReturnRow), { onConflict: "return_id" });
        return INITIAL_DATABASE.returns;
      }
    }
    return (data as ReturnRow[]).map(fromReturnRow);
  } catch {
    return null;
  }
}

export async function syncReturnToSupabase(ret: ReturnRequest): Promise<void> {
  const supabase = getSupabaseClient();
  if (!supabase) return;
  try {
    await supabase.from("returns").upsert(toReturnRow(ret), { onConflict: "return_id" });
  } catch {}
}

export async function getSupabaseSuppliers(): Promise<Supplier[] | null> {
  const supabase = getSupabaseClient();
  if (!supabase) return null;
  try {
    const { data, error } = await supabase.from("suppliers").select("*");
    if (error) return null;
    if ((!data || data.length === 0) && !seededTables.has("suppliers")) {
      seededTables.add("suppliers");
      if (INITIAL_DATABASE.suppliers.length > 0) {
        await supabase
          .from("suppliers")
          .upsert(INITIAL_DATABASE.suppliers.map(toSupplierRow), { onConflict: "id" });
        return INITIAL_DATABASE.suppliers;
      }
    }
    return (data as SupplierRow[]).map(fromSupplierRow);
  } catch {
    return null;
  }
}

export async function syncSupplierToSupabase(sup: Supplier): Promise<void> {
  const supabase = getSupabaseClient();
  if (!supabase) return;
  try {
    await supabase.from("suppliers").upsert(toSupplierRow(sup), { onConflict: "id" });
  } catch {}
}

export async function getSupabasePurchaseOrders(): Promise<PurchaseOrder[] | null> {
  const supabase = getSupabaseClient();
  if (!supabase) return null;
  try {
    const { data, error } = await supabase.from("purchase_orders").select("*");
    if (error) return null;
    if ((!data || data.length === 0) && !seededTables.has("purchase_orders")) {
      seededTables.add("purchase_orders");
      if (INITIAL_DATABASE.purchaseOrders.length > 0) {
        await supabase
          .from("purchase_orders")
          .upsert(INITIAL_DATABASE.purchaseOrders.map(toPurchaseOrderRow), { onConflict: "po_id" });
        return INITIAL_DATABASE.purchaseOrders;
      }
    }
    return (data as PurchaseOrderRow[]).map(fromPurchaseOrderRow);
  } catch {
    return null;
  }
}

export async function syncPurchaseOrderToSupabase(po: PurchaseOrder): Promise<void> {
  const supabase = getSupabaseClient();
  if (!supabase) return;
  try {
    await supabase.from("purchase_orders").upsert(toPurchaseOrderRow(po), { onConflict: "po_id" });
  } catch {}
}

export async function getSupabaseCoupons(): Promise<Coupon[] | null> {
  const supabase = getSupabaseClient();
  if (!supabase) return null;
  try {
    const { data, error } = await supabase.from("coupons").select("*");
    if (error) return null;
    if ((!data || data.length === 0) && !seededTables.has("coupons")) {
      seededTables.add("coupons");
      if (INITIAL_DATABASE.coupons.length > 0) {
        await supabase
          .from("coupons")
          .upsert(INITIAL_DATABASE.coupons.map(toCouponRow), { onConflict: "code" });
        return INITIAL_DATABASE.coupons;
      }
    }
    return (data as CouponRow[]).map(fromCouponRow);
  } catch {
    return null;
  }
}

export async function syncCouponToSupabase(coupon: Coupon): Promise<void> {
  const supabase = getSupabaseClient();
  if (!supabase) return;
  try {
    await supabase.from("coupons").upsert(toCouponRow(coupon), { onConflict: "code" });
  } catch {}
}

export async function getSupabaseActivityLogs(): Promise<ActivityLog[] | null> {
  const supabase = getSupabaseClient();
  if (!supabase) return null;
  try {
    const { data, error } = await supabase
      .from("activity_logs")
      .select("*")
      .order("timestamp", { ascending: false })
      .limit(30);
    if (error) return null;
    return (data as ActivityLogRow[]).map(fromActivityLogRow);
  } catch {
    return null;
  }
}

export async function syncActivityLogToSupabase(log: ActivityLog): Promise<void> {
  const supabase = getSupabaseClient();
  if (!supabase) return;
  try {
    await supabase.from("activity_logs").upsert(toActivityLogRow(log), { onConflict: "id" });
  } catch {}
}
