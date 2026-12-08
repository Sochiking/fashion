import React from "react";
import { CartClient } from "@/components/CartClient";
import { fetchCatalogServer } from "@/lib/server-fetch";

export const dynamic = "force-dynamic";

export default async function CartPage() {
  const catalog = await fetchCatalogServer({ pageSize: 4, sort: "featured" });

  return <CartClient recommendedProducts={catalog.items} />;
}
