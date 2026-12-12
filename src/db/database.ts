import fs from "fs";
import path from "path";
import { StoreDatabase } from "@/types/ecommerce";
import { INITIAL_DATABASE } from "./seedData";
import { applyPriceBookToProducts } from "@/lib/priceBook";

const PRIMARY_DB_PATH = path.join(process.cwd(), "data", "sinchi-db.json");
const TMP_DB_PATH = "/tmp/sinchi-db.json";

let memoryFallback: StoreDatabase | null = null;

function withPriceBook(db: StoreDatabase): StoreDatabase {
  const { products } = applyPriceBookToProducts(db.products);
  db.products = products;
  return db;
}

function ensureDbFile(): string {
  // Prefer /tmp if already created (serverless writable cache)
  if (fs.existsSync(TMP_DB_PATH)) {
    return TMP_DB_PATH;
  }

  // Check primary project data/sinchi-db.json
  if (fs.existsSync(PRIMARY_DB_PATH)) {
    try {
      fs.accessSync(PRIMARY_DB_PATH, fs.constants.W_OK);
      return PRIMARY_DB_PATH;
    } catch {
      // Read-only filesystem (e.g., Vercel production lambda): seed /tmp copy
      try {
        const raw = fs.readFileSync(PRIMARY_DB_PATH, "utf-8");
        fs.writeFileSync(TMP_DB_PATH, raw, "utf-8");
        return TMP_DB_PATH;
      } catch {
        return PRIMARY_DB_PATH;
      }
    }
  }

  // Try creating data/sinchi-db.json from INITIAL_DATABASE
  try {
    const dir = path.dirname(PRIMARY_DB_PATH);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    fs.writeFileSync(PRIMARY_DB_PATH, JSON.stringify(INITIAL_DATABASE, null, 2), "utf-8");
    return PRIMARY_DB_PATH;
  } catch {
    try {
      fs.writeFileSync(TMP_DB_PATH, JSON.stringify(INITIAL_DATABASE, null, 2), "utf-8");
      return TMP_DB_PATH;
    } catch {
      return "";
    }
  }
}

export function readDatabase(): StoreDatabase {
  const dbPath = ensureDbFile();
  if (!dbPath) {
    if (!memoryFallback) {
      memoryFallback = structuredClone(INITIAL_DATABASE);
    }
    return withPriceBook(memoryFallback);
  }

  try {
    const raw = fs.readFileSync(dbPath, "utf-8");
    const parsed = JSON.parse(raw) as StoreDatabase;
    memoryFallback = withPriceBook(parsed);
    return memoryFallback;
  } catch {
    if (!memoryFallback) {
      memoryFallback = structuredClone(INITIAL_DATABASE);
    }
    return withPriceBook(memoryFallback);
  }
}

export function writeDatabase(db: StoreDatabase): StoreDatabase {
  db.meta.lastUpdated = new Date().toISOString();
  memoryFallback = db;

  const targetPaths = [PRIMARY_DB_PATH, TMP_DB_PATH];
  let written = false;

  for (const target of targetPaths) {
    try {
      const dir = path.dirname(target);
      if (!fs.existsSync(dir)) {
        fs.mkdirSync(dir, { recursive: true });
      }
      fs.writeFileSync(target, JSON.stringify(db, null, 2), "utf-8");
      written = true;
      if (target === PRIMARY_DB_PATH) break;
    } catch {
      // Fall through to /tmp if primary path is read-only
    }
  }

  if (!written) {
    memoryFallback = db;
  }
  return db;
}

export function updateDatabase(updater: (db: StoreDatabase) => StoreDatabase | void): StoreDatabase {
  const current = readDatabase();
  const next = updater(current) || current;
  return writeDatabase(next);
}

export function generateNextOrderId(db: StoreDatabase): string {
  db.meta.orderSequence = (db.meta.orderSequence || 1005) + 1;
  const year = new Date().getFullYear();
  return `SGE-${year}-${db.meta.orderSequence}`;
}
