export type CategorySlug =
  | "religious-idols"
  | "backpacks-luggage"
  | "baby-care"
  | "home-kitchen"
  | "lifestyle-accessories"
  | "general-merchandise";

export interface CategoryInfo {
  slug: CategorySlug;
  name: string;
  shortName: string;
  description: string;
  image: string;
  accentColor: string;
  subcategories: string[];
}

export interface ProductReview {
  id: string;
  customerName: string;
  rating: number;
  title: string;
  comment: string;
  date: string;
  verified: boolean;
}

export interface Product {
  id: string; // e.g., PRD-101
  skuId: string; // e.g., SGE-IDOL-BRS-01
  name: string;
  brand: string;
  category: CategorySlug;
  subcategory: string;
  description: string;
  highlights: string[];
  images: string[];
  videoUrl?: string;
  mrp: number;
  sellingPrice: number;
  purchasePrice: number;
  discountPercent: number;
  gstRate: number; // 5 | 12 | 18
  hsnCode: string;
  stockQuantity: number;
  lowStockThreshold: number;
  weightGrams: number;
  dimensionsCm: string;
  colors: string[];
  sizes: string[];
  supplierId: string;
  supplierName: string;
  warranty: string;
  returnPolicy: string;
  status: "active" | "draft" | "out_of_stock";
  badge?: "Best Seller" | "New Arrival" | "Trending" | "Flash Deal";
  featured?: boolean;
  rating: number;
  reviewCount: number;
  reviews: ProductReview[];
  marketplaces: ("Sinchi.shop" | "Amazon" | "Flipkart" | "Meesho" | "Myntra")[];
  createdAt: string;
}

export type OrderSource = "Sinchi.shop" | "Amazon" | "Flipkart" | "Meesho" | "Myntra";

export type OrderStatus =
  | "Pending"
  | "Confirmed"
  | "Packed"
  | "Shipped"
  | "Out for Delivery"
  | "Delivered"
  | "Cancelled"
  | "Returned"
  | "RTO";

export type PaymentMethod =
  | "UPI QR (PhonePe)"
  | "Razorpay / Card"
  | "Net Banking"
  | "Cash on Delivery"
  | "Cash on Delivery (₹80 Advance)";

export type PaymentStatus =
  | "Paid"
  | "Pending Verification"
  | "COD Pending"
  | "COD Advance Paid"
  | "Refunded";

export interface OrderItem {
  productId: string;
  skuId: string;
  name: string;
  image: string;
  quantity: number;
  mrp: number;
  unitPrice: number;
  purchasePrice: number;
  gstRate: number;
  hsnCode: string;
  selectedColor?: string;
  selectedSize?: string;
}

export interface DeliveryAddress {
  fullName: string;
  phone: string;
  email: string;
  addressLine1: string;
  addressLine2?: string;
  city: string;
  state: string;
  pincode: string;
  label?: "Home" | "Office" | "Other";
}

export interface OrderTimelineEvent {
  status: string;
  description: string;
  location: string;
  timestamp: string;
}

export interface Order {
  orderId: string; // e.g., SGE-2026-1001
  customerId: string;
  customerName: string;
  customerPhone: string;
  customerEmail: string;
  deliveryAddress: DeliveryAddress;
  items: OrderItem[];
  subtotal: number;
  discountAmount: number;
  couponCode?: string;
  shippingCharge: number;
  gstAmount: number;
  totalAmount: number;
  paymentMethod: PaymentMethod;
  paymentStatus: PaymentStatus;
  transactionId: string; // UTR / PhonePe Ref / Razorpay Txn ID
  advancePaidAmount?: number;
  codRemainingAmount?: number;
  razorpayOrderId?: string;
  razorpayPaymentId?: string;
  orderSource: OrderSource;
  shippingPartner: string;
  awbNumber: string;
  expectedDeliveryDate: string;
  status: OrderStatus;
  timeline: OrderTimelineEvent[];
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

export interface ReturnRequest {
  returnId: string;
  orderId: string;
  skuId: string;
  productName: string;
  customerName: string;
  reason: string;
  type: "Return" | "Replacement" | "RTO";
  requestDate: string;
  pickupStatus: "Scheduled" | "Picked Up" | "In Transit" | "Received at Warehouse" | "N/A";
  approvalStatus: "Pending" | "Approved" | "Rejected";
  replacementStatus: "Not Requested" | "Dispatched" | "Completed";
  refundAmount: number;
  refundTransactionId?: string;
  customerImages: string[];
}

export interface Supplier {
  id: string;
  name: string;
  contactPerson: string;
  phone: string;
  email: string;
  city: string;
  gstin: string;
  categoriesSupplied: string[];
  totalPurchaseValue: number;
  lastOrderDate: string;
}

export interface PurchaseOrder {
  poId: string;
  supplierId: string;
  supplierName: string;
  skuId: string;
  productName: string;
  quantity: number;
  unitCost: number;
  totalCost: number;
  invoiceNumber: string;
  status: "Ordered" | "Received" | "Partial";
  date: string;
}

export interface Coupon {
  code: string;
  description: string;
  discountType: "percent" | "flat";
  value: number;
  minOrderAmount: number;
  maxDiscount?: number;
  active: boolean;
  usageCount: number;
  expiresAt: string;
}

export interface CustomerAccount {
  id: string;
  name: string;
  email: string;
  phone: string;
  authProvider?: "google" | "credentials" | "otp";
  googleSub?: string;
  avatarUrl?: string;
  passwordHash?: string;
  emailVerified: boolean;
  phoneVerified: boolean;
  addresses: DeliveryAddress[];
  wishlist: string[];
  createdAt: string;
  lastLoginAt?: string;
}

export type PublicCustomerAccount = Omit<CustomerAccount, "passwordHash">;

export interface ActivityLog {
  id: string;
  actor: string;
  role: "Super Admin" | "Inventory Manager" | "Order Ops" | "System";
  action: string;
  targetId: string;
  timestamp: string;
}

export interface StoreDatabase {
  meta: {
    version: string;
    businessName: string;
    domain: string;
    lastUpdated: string;
    orderSequence: number;
  };
  categories: CategoryInfo[];
  products: Product[];
  orders: Order[];
  returns: ReturnRequest[];
  suppliers: Supplier[];
  purchaseOrders: PurchaseOrder[];
  coupons: Coupon[];
  customers: CustomerAccount[];
  activityLogs: ActivityLog[];
}
