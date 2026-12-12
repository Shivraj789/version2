import { NextRequest, NextResponse } from "next/server";
import {
  addPurchaseOrderAsync,
  addSupplierAsync,
  getErpSnapshotAsync,
} from "@/db/repositories/erpRepo";
import { upsertProductAsync } from "@/db/repositories/productsRepo";
import { getAdminSession } from "@/lib/adminAuth";
import { CategorySlug, Product } from "@/types/ecommerce";

export async function GET() {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Admin authentication required" }, { status: 401 });
  }
  const snapshot = await getErpSnapshotAsync();
  return NextResponse.json(snapshot);
}

export async function POST(req: NextRequest) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Admin authentication required" }, { status: 401 });
  }
  try {
    const body = await req.json();
    if (body.type === "supplier") {
      const supplier = await addSupplierAsync(body.data);
      return NextResponse.json({ supplier }, { status: 201 });
    }
    if (body.type === "purchaseOrder") {
      const po = await addPurchaseOrderAsync(body.data);
      return NextResponse.json({ purchaseOrder: po }, { status: 201 });
    }
    if (body.type === "bulkImportProducts" && Array.isArray(body.rows)) {
      const imported: Product[] = [];
      for (const row of body.rows) {
        const mrp = Number(row.mrp || 1499);
        const sellingPrice = Number(row.sellingPrice || 999);
        const prod: Product = {
          id: row.id || `PRD-${Math.floor(700 + Math.random() * 9000)}`,
          skuId: row.skuId || `SGE-CSV-${Math.floor(1000 + Math.random() * 9000)}`,
          name: row.name || "Imported Product",
          brand: row.brand || "Sinchi Global",
          category: (row.category as CategorySlug) || "general-merchandise",
          subcategory: row.subcategory || "General",
          description: row.description || row.name || "Imported via CSV",
          highlights: ["Bulk imported via CSV/Excel", "GST invoice ready"],
          images: [row.image || "/images/products/merch-lamp.jpg"],
          mrp,
          sellingPrice,
          purchasePrice: Number(row.purchasePrice || Math.round(sellingPrice * 0.55)),
          discountPercent: mrp > sellingPrice ? Math.round(((mrp - sellingPrice) / mrp) * 100) : 0,
          gstRate: Number(row.gstRate || 18),
          hsnCode: row.hsnCode || "999999",
          stockQuantity: Number(row.stockQuantity || 25),
          lowStockThreshold: 10,
          weightGrams: Number(row.weightGrams || 500),
          dimensionsCm: row.dimensionsCm || "20 x 15 x 10",
          colors: ["Standard"],
          sizes: ["Standard"],
          supplierId: "SUP-04",
          supplierName: row.supplierName || "Apex Steel & Smart Home Exports",
          warranty: "6 Months Warranty",
          returnPolicy: "7 Days Easy Replacement",
          status: "active",
          badge: "New Arrival",
          featured: false,
          rating: 4.7,
          reviewCount: 0,
          reviews: [],
          marketplaces: ["Sinchi.shop", "Amazon", "Flipkart"],
          createdAt: new Date().toISOString(),
        };
        imported.push(await upsertProductAsync(prod, "CSV Importer"));
      }
      return NextResponse.json({ importedCount: imported.length, products: imported });
    }
    return NextResponse.json({ error: "Unsupported action type" }, { status: 400 });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "ERP action failed" },
      { status: 500 }
    );
  }
}
