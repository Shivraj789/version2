import React from "react";
import { readDatabase } from "@/db/database";
import { listProductsAsync } from "@/db/repositories/productsRepo";
import { ShopCatalogClient } from "@/components/shop/ShopCatalogClient";

export const dynamic = "force-dynamic";

export default async function ShopPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string; search?: string }>;
}) {
  const params = await searchParams;
  const db = readDatabase();
  const products = await listProductsAsync();

  return (
    <ShopCatalogClient
      initialProducts={products}
      categories={db.categories}
      initialCategory={params.category || "all"}
      initialSearch={params.search || ""}
    />
  );
}
