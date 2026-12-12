import { readDatabase, updateDatabase } from "../database";
import {
  deleteProductFromSupabase,
  getSupabaseProductById,
  getSupabaseProducts,
  syncActivityLogToSupabase,
  syncProductToSupabase,
} from "../supabase";
import {
  applyPriceBookToProducts,
  applyPriceEntry,
  deletePriceBookEntry,
  getPriceBookFileInfo,
  hasPriceBookChangedSinceSync,
  markPriceBookSynced,
  upsertPriceBookEntry,
} from "@/lib/priceBook";
import { Product } from "@/types/ecommerce";

function filterProducts(
  source: Product[],
  filters?: {
    category?: string;
    search?: string;
    badge?: string;
    featured?: boolean;
  }
) {
  let items = [...source];
  if (filters?.category && filters.category !== "all") {
    items = items.filter((p) => p.category === filters.category);
  }
  if (filters?.badge) {
    items = items.filter((p) => p.badge === filters.badge);
  }
  if (filters?.featured) {
    items = items.filter((p) => p.featured);
  }
  if (filters?.search) {
    const q = filters.search.toLowerCase().trim();
    items = items.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.skuId.toLowerCase().includes(q) ||
        p.id.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        p.subcategory.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q)
    );
  }
  return items;
}

export async function syncPriceBookToProducts(products: Product[]): Promise<Product[]> {
  const { products: synced, changedProducts, mtimeMs } = applyPriceBookToProducts(products);
  if (hasPriceBookChangedSinceSync(mtimeMs)) {
    if (changedProducts.length > 0) {
      await Promise.all(changedProducts.map((p) => syncProductToSupabase(p)));
      updateDatabase((db) => {
        for (const cp of changedProducts) {
          const idx = db.products.findIndex((x) => x.id === cp.id);
          if (idx >= 0) db.products[idx] = cp;
        }
      });
    }
    markPriceBookSynced(mtimeMs);
  }
  return synced;
}

export async function listProductsAsync(filters?: {
  category?: string;
  search?: string;
  badge?: string;
  featured?: boolean;
}) {
  const supabaseItems = await getSupabaseProducts();
  if (supabaseItems) {
    const synced = await syncPriceBookToProducts(supabaseItems);
    return filterProducts(synced, filters);
  }
  return listProducts(filters);
}

export async function getProductByIdAsync(idOrSku: string): Promise<Product | undefined> {
  const supabaseProd = await getSupabaseProductById(idOrSku);
  if (supabaseProd) {
    const { entries, mtimeMs } = getPriceBookFileInfo();
    if (hasPriceBookChangedSinceSync(mtimeMs)) {
      const { product, changed } = applyPriceEntry(supabaseProd, entries[supabaseProd.id]);
      if (changed) {
        await syncProductToSupabase(product);
        return product;
      }
    }
    return applyPriceEntry(supabaseProd, entries[supabaseProd.id]).product;
  }
  return getProductById(idOrSku);
}

export function listProducts(filters?: {
  category?: string;
  search?: string;
  badge?: string;
  featured?: boolean;
}) {
  const db = readDatabase();
  return filterProducts(db.products, filters);
}

export function getProductById(idOrSku: string): Product | undefined {
  const db = readDatabase();
  const q = idOrSku.toLowerCase();
  return db.products.find(
    (p) => p.id.toLowerCase() === q || p.skuId.toLowerCase() === q
  );
}

export function upsertProduct(product: Product, actor = "Admin"): Product {
  const log = {
    id: `LOG-${Date.now()}`,
    actor,
    role: "Super Admin" as const,
    action: `Saved product ${product.name} (${product.skuId})`,
    targetId: product.id,
    timestamp: new Date().toISOString(),
  };

  updateDatabase((db) => {
    const idx = db.products.findIndex((p) => p.id === product.id);
    if (idx >= 0) {
      db.products[idx] = product;
    } else {
      db.products.unshift(product);
    }
    log.action = `${idx >= 0 ? "Updated" : "Created"} product ${product.name} (${product.skuId})`;
    db.activityLogs.unshift(log);
  });

  upsertPriceBookEntry(product);
  syncProductToSupabase(product).catch(() => {});
  syncActivityLogToSupabase(log).catch(() => {});
  return product;
}

export function deleteProduct(productId: string, actor = "Admin"): boolean {
  let removed = false;
  const log = {
    id: `LOG-${Date.now()}`,
    actor,
    role: "Super Admin" as const,
    action: `Deleted product ${productId}`,
    targetId: productId,
    timestamp: new Date().toISOString(),
  };

  updateDatabase((db) => {
    const before = db.products.length;
    db.products = db.products.filter((p) => p.id !== productId);
    removed = db.products.length < before;
    if (removed) {
      db.activityLogs.unshift(log);
    }
  });

  deletePriceBookEntry(productId);
  deleteProductFromSupabase(productId).catch(() => {});
  if (removed) {
    syncActivityLogToSupabase(log).catch(() => {});
  }
  return removed;
}

export async function upsertProductAsync(product: Product, actor = "Admin"): Promise<Product> {
  const log = {
    id: `LOG-${Date.now()}`,
    actor,
    role: "Super Admin" as const,
    action: `Saved product ${product.name} (${product.skuId})`,
    targetId: product.id,
    timestamp: new Date().toISOString(),
  };

  updateDatabase((db) => {
    const idx = db.products.findIndex((p) => p.id === product.id);
    if (idx >= 0) {
      db.products[idx] = product;
    } else {
      db.products.unshift(product);
    }
    log.action = `${idx >= 0 ? "Updated" : "Created"} product ${product.name} (${product.skuId})`;
    db.activityLogs.unshift(log);
  });

  upsertPriceBookEntry(product);
  await Promise.all([
    syncProductToSupabase(product),
    syncActivityLogToSupabase(log),
  ]);
  return product;
}

export async function deleteProductAsync(productId: string, actor = "Admin"): Promise<boolean> {
  const log = {
    id: `LOG-${Date.now()}`,
    actor,
    role: "Super Admin" as const,
    action: `Deleted product ${productId}`,
    targetId: productId,
    timestamp: new Date().toISOString(),
  };

  let removedLocally = false;
  updateDatabase((db) => {
    const before = db.products.length;
    db.products = db.products.filter((p) => p.id !== productId);
    removedLocally = db.products.length < before;
    if (removedLocally) {
      db.activityLogs.unshift(log);
    }
  });

  deletePriceBookEntry(productId);
  const [supaRes] = await Promise.all([
    deleteProductFromSupabase(productId),
    syncActivityLogToSupabase(log),
  ]);

  return supaRes.ok || removedLocally;
}
