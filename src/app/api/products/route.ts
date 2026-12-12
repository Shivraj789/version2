import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import {
  deleteProductAsync,
  listProductsAsync,
  upsertProductAsync,
} from "@/db/repositories/productsRepo";
import { readDatabase } from "@/db/database";
import { getAdminSession } from "@/lib/adminAuth";
import { Product } from "@/types/ecommerce";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const category = searchParams.get("category") || undefined;
  const search = searchParams.get("search") || undefined;
  const badge = searchParams.get("badge") || undefined;
  const featured = searchParams.get("featured") === "true" ? true : undefined;

  const products = await listProductsAsync({ category, search, badge, featured });
  const db = readDatabase();

  return NextResponse.json({
    products,
    categories: db.categories,
    total: products.length,
  });
}

export async function POST(req: NextRequest) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Admin authentication required" }, { status: 401 });
  }
  try {
    const body = (await req.json()) as Partial<Product>;
    if (!body.name || !body.sellingPrice || !body.category) {
      return NextResponse.json(
        { error: "Product name, category, and sellingPrice are required" },
        { status: 400 }
      );
    }

    const mrp = Number(body.mrp || body.sellingPrice * 1.4);
    const sellingPrice = Number(body.sellingPrice);
    const discountPercent =
      mrp > sellingPrice ? Math.round(((mrp - sellingPrice) / mrp) * 100) : 0;

    const product: Product = {
      id: body.id || `PRD-${Math.floor(700 + Math.random() * 9000)}`,
      skuId: body.skuId || `SGE-SKU-${Date.now().toString().slice(-5)}`,
      name: body.name,
      brand: body.brand || "Sinchi Global",
      category: body.category,
      subcategory: body.subcategory || "General",
      description: body.description || body.name,
      highlights: body.highlights?.length
        ? body.highlights
        : ["Genuine Sinchi Global Enterprises quality", "GST Invoice included"],
      images: body.images?.length ? body.images : ["/images/products/merch-lamp.jpg"],
      videoUrl: body.videoUrl,
      mrp,
      sellingPrice,
      purchasePrice: Number(body.purchasePrice || Math.round(sellingPrice * 0.55)),
      discountPercent,
      gstRate: Number(body.gstRate || 18),
      hsnCode: body.hsnCode || "999999",
      stockQuantity: Number(body.stockQuantity ?? 25),
      lowStockThreshold: Number(body.lowStockThreshold ?? 10),
      weightGrams: Number(body.weightGrams || 500),
      dimensionsCm: body.dimensionsCm || "20 x 15 x 10",
      colors: body.colors?.length ? body.colors : ["Standard"],
      sizes: body.sizes?.length ? body.sizes : ["Standard"],
      supplierId: body.supplierId || "SUP-04",
      supplierName: body.supplierName || "Apex Steel & Smart Home Exports",
      warranty: body.warranty || "6 Months Warranty",
      returnPolicy: body.returnPolicy || "7 Days Easy Replacement",
      status: body.status || "active",
      badge: body.badge,
      featured: body.featured ?? false,
      rating: body.rating ?? 4.7,
      reviewCount: body.reviewCount ?? 12,
      reviews: body.reviews || [],
      marketplaces: body.marketplaces?.length
        ? body.marketplaces
        : ["Sinchi.shop", "Amazon", "Flipkart"],
      createdAt: body.createdAt || new Date().toISOString(),
    };

    const saved = await upsertProductAsync(product);
    revalidatePath("/");
    revalidatePath("/shop");
    revalidatePath("/categories");
    return NextResponse.json({ product: saved }, { status: 201 });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Failed to save product" },
      { status: 500 }
    );
  }
}

export async function DELETE(req: NextRequest) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Admin authentication required" }, { status: 401 });
  }
  const { searchParams } = new URL(req.url);
  const id = searchParams.get("id");
  if (!id) {
    return NextResponse.json({ error: "Product id is required" }, { status: 400 });
  }
  const removed = await deleteProductAsync(id);
  revalidatePath("/");
  revalidatePath("/shop");
  revalidatePath("/categories");
  return NextResponse.json({ removed });
}
