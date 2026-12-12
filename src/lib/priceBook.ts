import fs from "fs";
import path from "path";
import { Product } from "@/types/ecommerce";

export interface PriceBookEntry {
  name: string;
  skuId: string;
  mrp: number;
  sellingPrice: number;
  purchasePrice: number;
}

export type PriceBookMap = Record<string, PriceBookEntry>;

const PRICE_BOOK_PATH = path.join(process.cwd(), "product-prices", "prices.json");

let lastSyncedMtimeMs = 0;

export function getPriceBookFileInfo(): {
  entries: PriceBookMap;
  mtimeMs: number;
} {
  try {
    if (!fs.existsSync(PRICE_BOOK_PATH)) {
      return { entries: {}, mtimeMs: 0 };
    }
    const stat = fs.statSync(PRICE_BOOK_PATH);
    const raw = fs.readFileSync(PRICE_BOOK_PATH, "utf-8");
    const parsed = JSON.parse(raw) as PriceBookMap;
    return { entries: parsed || {}, mtimeMs: stat.mtimeMs };
  } catch {
    return { entries: {}, mtimeMs: 0 };
  }
}

export function applyPriceEntry(product: Product, entry?: PriceBookEntry): {
  product: Product;
  changed: boolean;
} {
  if (!entry) return { product, changed: false };

  const mrp = Number(entry.mrp);
  const sellingPrice = Number(entry.sellingPrice);
  const purchasePrice = Number(entry.purchasePrice);

  const nextMrp = Number.isFinite(mrp) && mrp > 0 ? mrp : product.mrp;
  const nextSell =
    Number.isFinite(sellingPrice) && sellingPrice > 0 ? sellingPrice : product.sellingPrice;
  const nextPurchase =
    Number.isFinite(purchasePrice) && purchasePrice >= 0
      ? purchasePrice
      : product.purchasePrice;

  const nextDiscount =
    nextMrp > nextSell ? Math.round(((nextMrp - nextSell) / nextMrp) * 100) : 0;

  const changed =
    nextMrp !== product.mrp ||
    nextSell !== product.sellingPrice ||
    nextPurchase !== product.purchasePrice ||
    nextDiscount !== product.discountPercent;

  if (!changed) return { product, changed: false };

  return {
    changed: true,
    product: {
      ...product,
      mrp: nextMrp,
      sellingPrice: nextSell,
      purchasePrice: nextPurchase,
      discountPercent: nextDiscount,
    },
  };
}

export function applyPriceBookToProducts(products: Product[]): {
  products: Product[];
  changedProducts: Product[];
  mtimeMs: number;
} {
  const { entries, mtimeMs } = getPriceBookFileInfo();
  const changedProducts: Product[] = [];
  const nextProducts = products.map((p) => {
    const res = applyPriceEntry(p, entries[p.id]);
    if (res.changed) changedProducts.push(res.product);
    return res.product;
  });
  return { products: nextProducts, changedProducts, mtimeMs };
}

export function hasPriceBookChangedSinceSync(mtimeMs: number): boolean {
  return mtimeMs > 0 && mtimeMs !== lastSyncedMtimeMs;
}

export function markPriceBookSynced(mtimeMs: number): void {
  if (mtimeMs > 0) {
    lastSyncedMtimeMs = mtimeMs;
  }
}

export function upsertPriceBookEntry(product: Product): void {
  try {
    const dir = path.dirname(PRICE_BOOK_PATH);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    const { entries } = getPriceBookFileInfo();
    entries[product.id] = {
      name: product.name,
      skuId: product.skuId,
      mrp: Number(product.mrp),
      sellingPrice: Number(product.sellingPrice),
      purchasePrice: Number(product.purchasePrice),
    };
    fs.writeFileSync(PRICE_BOOK_PATH, JSON.stringify(entries, null, 2) + "\n", "utf-8");
    const stat = fs.statSync(PRICE_BOOK_PATH);
    lastSyncedMtimeMs = stat.mtimeMs;
  } catch {
    // Read-only filesystems ignore local file writes safely
  }
}

export function deletePriceBookEntry(productId: string): void {
  try {
    if (!fs.existsSync(PRICE_BOOK_PATH)) return;
    const { entries } = getPriceBookFileInfo();
    if (!(productId in entries)) return;
    delete entries[productId];
    fs.writeFileSync(PRICE_BOOK_PATH, JSON.stringify(entries, null, 2) + "\n", "utf-8");
    const stat = fs.statSync(PRICE_BOOK_PATH);
    lastSyncedMtimeMs = stat.mtimeMs;
  } catch {
    // Ignore on read-only filesystems
  }
}
