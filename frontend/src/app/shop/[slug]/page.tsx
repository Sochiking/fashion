import React from "react";
import { ProductDetailClient } from "@/components/ProductDetailClient";
import { fetchProductDetailServer } from "@/lib/server-fetch";

export const dynamic = "force-dynamic";

export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const initialDetail = await fetchProductDetailServer(slug);

  return <ProductDetailClient initialDetail={initialDetail} />;
}
