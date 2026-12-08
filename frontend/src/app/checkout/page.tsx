import React from "react";
import { CheckoutClient } from "@/components/CheckoutClient";
import { fetchCatalogServer } from "@/lib/server-fetch";

export const dynamic = "force-dynamic";

export default async function CheckoutPage() {
  const catalog = await fetchCatalogServer({ pageSize: 4, sort: "featured" });

  return <CheckoutClient recommendedProducts={catalog.items} />;
}
