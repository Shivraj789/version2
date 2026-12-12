import React from "react";
import { OrderTrackerClient } from "@/components/orders/OrderTrackerClient";

export const dynamic = "force-dynamic";

export default async function TrackOrderPage({
  searchParams,
}: {
  searchParams: Promise<{ id?: string }>;
}) {
  const params = await searchParams;
  return <OrderTrackerClient initialId={params.id || ""} />;
}
