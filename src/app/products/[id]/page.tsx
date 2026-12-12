import React from "react";
import { notFound } from "next/navigation";
import { getProductByIdAsync, listProductsAsync } from "@/db/repositories/productsRepo";
import { ProductDetailClient } from "@/components/shop/ProductDetailClient";

export const dynamic = "force-dynamic";

export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const product = await getProductByIdAsync(decodeURIComponent(id));
  if (!product) {
    notFound();
  }

  const related = (await listProductsAsync({ category: product.category }))
    .filter((p) => p.id !== product.id)
    .slice(0, 4);

  return <ProductDetailClient product={product} related={related} />;
}
