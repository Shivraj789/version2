import crypto from "crypto";
import { readDatabase, updateDatabase } from "../database";
import {
  getSupabaseCustomerByEmail,
  getSupabaseCustomerById,
  getSupabaseOrders,
  syncActivityLogToSupabase,
  syncCustomerToSupabase,
} from "../supabase";
import {
  CustomerAccount,
  DeliveryAddress,
  Order,
  PublicCustomerAccount,
} from "@/types/ecommerce";

export const GOOGLE_CLIENT_ID =
  process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID ||
  "602152551161-ai6h656hjlihdlrontcr8tglk44p1aqf.apps.googleusercontent.com";

export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString("hex");
  const derived = crypto.scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${derived}`;
}

export function verifyPassword(password: string, storedHash: string): boolean {
  const [salt, keyHex] = storedHash.split(":");
  if (!salt || !keyHex) return false;
  const derived = crypto.scryptSync(password, salt, 64);
  const keyBuf = Buffer.from(keyHex, "hex");
  if (derived.length !== keyBuf.length) return false;
  return crypto.timingSafeEqual(derived, keyBuf);
}

export function sanitizeCustomer(c: CustomerAccount): PublicCustomerAccount {
  const { passwordHash: _removed, ...pub } = c;
  return pub;
}

export function findCustomerById(customerId: string): PublicCustomerAccount | null {
  const db = readDatabase();
  const found = db.customers.find((c) => c.id === customerId);
  return found ? sanitizeCustomer(found) : null;
}

export async function findCustomerByIdAsync(
  customerId: string
): Promise<PublicCustomerAccount | null> {
  const supa = await getSupabaseCustomerById(customerId);
  if (supa) return sanitizeCustomer(supa);
  return findCustomerById(customerId);
}

export function findCustomerByEmail(email: string): PublicCustomerAccount | null {
  const db = readDatabase();
  const norm = email.trim().toLowerCase();
  const found = db.customers.find((c) => c.email.toLowerCase() === norm);
  return found ? sanitizeCustomer(found) : null;
}

export function getOrdersForCustomer(customer: PublicCustomerAccount): Order[] {
  const db = readDatabase();
  const normEmail = customer.email.trim().toLowerCase();
  const normPhone = customer.phone.replace(/\D/g, "").slice(-10);

  return db.orders.filter((o) => {
    if (o.customerId === customer.id) return true;
    if (normEmail && o.customerEmail.trim().toLowerCase() === normEmail) return true;
    if (normPhone && normPhone.length === 10) {
      const oPhone = o.customerPhone.replace(/\D/g, "").slice(-10);
      if (oPhone === normPhone) return true;
    }
    return false;
  });
}

export async function getOrdersForCustomerAsync(
  customer: PublicCustomerAccount
): Promise<Order[]> {
  const supaOrders = await getSupabaseOrders();
  const orders = supaOrders || readDatabase().orders;
  const normEmail = customer.email.trim().toLowerCase();
  const normPhone = customer.phone.replace(/\D/g, "").slice(-10);

  return orders.filter((o) => {
    if (o.customerId === customer.id) return true;
    if (normEmail && o.customerEmail.trim().toLowerCase() === normEmail) return true;
    if (normPhone && normPhone.length === 10) {
      const oPhone = o.customerPhone.replace(/\D/g, "").slice(-10);
      if (oPhone === normPhone) return true;
    }
    return false;
  });
}

export function upsertGoogleCustomer(input: {
  sub: string;
  email: string;
  name: string;
  picture?: string;
}): { customer: PublicCustomerAccount; isNew: boolean } {
  const normEmail = input.email.trim().toLowerCase();
  let result!: PublicCustomerAccount;
  let fullCustomer!: CustomerAccount;
  let isNew = false;

  updateDatabase((db) => {
    const now = new Date().toISOString();
    const existing = db.customers.find(
      (c) =>
        (input.sub && c.googleSub === input.sub) ||
        c.email.toLowerCase() === normEmail
    );

    if (existing) {
      existing.googleSub = input.sub || existing.googleSub;
      existing.avatarUrl = input.picture || existing.avatarUrl;
      existing.name = existing.name || input.name;
      existing.emailVerified = true;
      existing.lastLoginAt = now;
      if (!existing.authProvider) existing.authProvider = "google";
      fullCustomer = existing;
      result = sanitizeCustomer(existing);
    } else {
      isNew = true;
      const created: CustomerAccount = {
        id: `CUST-${Date.now().toString().slice(-6)}`,
        name: input.name || normEmail.split("@")[0],
        email: normEmail,
        phone: "",
        authProvider: "google",
        googleSub: input.sub,
        avatarUrl: input.picture,
        emailVerified: true,
        phoneVerified: false,
        addresses: [],
        wishlist: [],
        createdAt: now,
        lastLoginAt: now,
      };
      db.customers.unshift(created);
      db.activityLogs.unshift({
        id: `LOG-${Date.now()}`,
        actor: created.name,
        role: "System",
        action: `New customer registered via Google Auth (${created.email})`,
        targetId: created.id,
        timestamp: now,
      });
      fullCustomer = created;
      result = sanitizeCustomer(created);
    }
  });

  syncCustomerToSupabase(fullCustomer).catch(() => {});
  return { customer: result, isNew };
}

export async function upsertGoogleCustomerAsync(input: {
  sub: string;
  email: string;
  name: string;
  picture?: string;
}): Promise<{ customer: PublicCustomerAccount; isNew: boolean }> {
  const normEmail = input.email.trim().toLowerCase();
  const existingSupa = await getSupabaseCustomerByEmail(normEmail);
  const now = new Date().toISOString();

  if (existingSupa) {
    existingSupa.googleSub = input.sub || existingSupa.googleSub;
    existingSupa.avatarUrl = input.picture || existingSupa.avatarUrl;
    existingSupa.name = existingSupa.name || input.name;
    existingSupa.emailVerified = true;
    existingSupa.lastLoginAt = now;
    if (!existingSupa.authProvider) existingSupa.authProvider = "google";
    await syncCustomerToSupabase(existingSupa);
    return { customer: sanitizeCustomer(existingSupa), isNew: false };
  }

  const res = upsertGoogleCustomer(input);
  const localRec = readDatabase().customers.find((c) => c.id === res.customer.id);
  if (localRec) {
    await syncCustomerToSupabase(localRec);
  }
  return res;
}

export function registerWithCredentials(input: {
  name: string;
  email: string;
  phone: string;
  password: string;
}): { customer?: PublicCustomerAccount; error?: string } {
  const normEmail = input.email.trim().toLowerCase();
  const db = readDatabase();
  const existing = db.customers.find((c) => c.email.toLowerCase() === normEmail);
  if (existing) {
    return {
      error:
        "An account with this email already exists. Please sign in using your password or Google.",
    };
  }

  let createdFull!: CustomerAccount;
  let createdSanitized!: PublicCustomerAccount;
  updateDatabase((store) => {
    const now = new Date().toISOString();
    const created: CustomerAccount = {
      id: `CUST-${Date.now().toString().slice(-6)}`,
      name: input.name.trim(),
      email: normEmail,
      phone: input.phone.trim(),
      authProvider: "credentials",
      passwordHash: hashPassword(input.password),
      emailVerified: true,
      phoneVerified: Boolean(input.phone.trim()),
      addresses: [],
      wishlist: [],
      createdAt: now,
      lastLoginAt: now,
    };
    store.customers.unshift(created);
    store.activityLogs.unshift({
      id: `LOG-${Date.now()}`,
      actor: created.name,
      role: "System",
      action: `New customer registered with credentials (${created.email})`,
      targetId: created.id,
      timestamp: now,
    });
    createdFull = created;
    createdSanitized = sanitizeCustomer(created);
  });

  syncCustomerToSupabase(createdFull).catch(() => {});
  return { customer: createdSanitized };
}

export async function registerWithCredentialsAsync(input: {
  name: string;
  email: string;
  phone: string;
  password: string;
}): Promise<{ customer?: PublicCustomerAccount; error?: string }> {
  const normEmail = input.email.trim().toLowerCase();
  const existingSupa = await getSupabaseCustomerByEmail(normEmail);
  if (existingSupa) {
    return {
      error:
        "An account with this email already exists. Please sign in using your password or Google.",
    };
  }
  const res = registerWithCredentials(input);
  if (res.customer) {
    const localRec = readDatabase().customers.find((c) => c.id === res.customer!.id);
    if (localRec) {
      await Promise.all([
        syncCustomerToSupabase(localRec),
        syncActivityLogToSupabase({
          id: `LOG-${Date.now()}`,
          actor: localRec.name,
          role: "System",
          action: `New customer registered with credentials (${localRec.email})`,
          targetId: localRec.id,
          timestamp: localRec.createdAt,
        }),
      ]);
    }
  }
  return res;
}

export function loginWithCredentials(input: {
  email: string;
  password: string;
}): { customer?: PublicCustomerAccount; error?: string; status?: number } {
  const normEmail = input.email.trim().toLowerCase();
  const db = readDatabase();
  const existing = db.customers.find((c) => c.email.toLowerCase() === normEmail);
  if (!existing) {
    return { error: "No account found for this email. Please register first.", status: 404 };
  }
  if (!existing.passwordHash) {
    return {
      error:
        "This account uses Google Sign-In and has no password set yet. Sign in with Google and set a password in your Account settings.",
      status: 400,
    };
  }
  if (!verifyPassword(input.password, existing.passwordHash)) {
    return { error: "Incorrect password. Please check your credentials.", status: 401 };
  }

  let updated!: PublicCustomerAccount;
  let fullUpdated!: CustomerAccount;
  updateDatabase((store) => {
    const rec = store.customers.find((c) => c.id === existing.id);
    if (rec) {
      rec.lastLoginAt = new Date().toISOString();
      fullUpdated = rec;
      updated = sanitizeCustomer(rec);
    }
  });

  if (fullUpdated) syncCustomerToSupabase(fullUpdated).catch(() => {});
  return { customer: updated };
}

export async function loginWithCredentialsAsync(input: {
  email: string;
  password: string;
}): Promise<{ customer?: PublicCustomerAccount; error?: string; status?: number }> {
  const normEmail = input.email.trim().toLowerCase();
  const supaExisting = await getSupabaseCustomerByEmail(normEmail);
  if (supaExisting) {
    if (!supaExisting.passwordHash) {
      return {
        error:
          "This account uses Google Sign-In and has no password set yet. Sign in with Google and set a password in your Account settings.",
        status: 400,
      };
    }
    if (!verifyPassword(input.password, supaExisting.passwordHash)) {
      return { error: "Incorrect password. Please check your credentials.", status: 401 };
    }
    supaExisting.lastLoginAt = new Date().toISOString();
    await syncCustomerToSupabase(supaExisting);
    return { customer: sanitizeCustomer(supaExisting) };
  }
  return loginWithCredentials(input);
}

function applyCustomerPatch(
  rec: CustomerAccount,
  patch: {
    name?: string;
    phone?: string;
    addresses?: DeliveryAddress[];
    addAddress?: DeliveryAddress;
    removeAddressIndex?: number;
    wishlist?: string[];
    newPassword?: string;
  }
) {
  if (patch.name !== undefined && patch.name.trim()) {
    rec.name = patch.name.trim();
  }
  if (patch.phone !== undefined) {
    rec.phone = patch.phone.trim();
    rec.phoneVerified = Boolean(rec.phone);
  }
  if (patch.addresses) {
    rec.addresses = patch.addresses;
  }
  if (patch.addAddress) {
    const addr = patch.addAddress;
    const duplicate = rec.addresses.some(
      (a) =>
        a.addressLine1.trim().toLowerCase() === addr.addressLine1.trim().toLowerCase() &&
        a.pincode.trim() === addr.pincode.trim()
    );
    if (!duplicate) {
      rec.addresses = [addr, ...rec.addresses];
    }
  }
  if (
    typeof patch.removeAddressIndex === "number" &&
    patch.removeAddressIndex >= 0 &&
    patch.removeAddressIndex < rec.addresses.length
  ) {
    rec.addresses = rec.addresses.filter((_, i) => i !== patch.removeAddressIndex);
  }
  if (patch.wishlist) {
    rec.wishlist = patch.wishlist;
  }
  if (patch.newPassword && patch.newPassword.length >= 6) {
    rec.passwordHash = hashPassword(patch.newPassword);
  }
}

export function updateCustomerRecord(
  customerId: string,
  patch: {
    name?: string;
    phone?: string;
    addresses?: DeliveryAddress[];
    addAddress?: DeliveryAddress;
    removeAddressIndex?: number;
    wishlist?: string[];
    newPassword?: string;
  }
): PublicCustomerAccount | null {
  let updated: PublicCustomerAccount | null = null;
  let fullRec: CustomerAccount | undefined;

  updateDatabase((db) => {
    const rec = db.customers.find((c) => c.id === customerId);
    if (!rec) return;
    applyCustomerPatch(rec, patch);
    fullRec = rec;
    updated = sanitizeCustomer(rec);
  });

  if (fullRec) syncCustomerToSupabase(fullRec).catch(() => {});
  return updated;
}

export async function updateCustomerRecordAsync(
  customerId: string,
  patch: {
    name?: string;
    phone?: string;
    addresses?: DeliveryAddress[];
    addAddress?: DeliveryAddress;
    removeAddressIndex?: number;
    wishlist?: string[];
    newPassword?: string;
  }
): Promise<PublicCustomerAccount | null> {
  const supaRec = await getSupabaseCustomerById(customerId);
  if (supaRec) {
    applyCustomerPatch(supaRec, patch);
    await syncCustomerToSupabase(supaRec);
    return sanitizeCustomer(supaRec);
  }
  return updateCustomerRecord(customerId, patch);
}
