import React from "react";
import { StoresClient } from "@/components/StoresClient";
import { fetchStoresServer } from "@/lib/server-fetch";

export const dynamic = "force-dynamic";

export default async function StoresPage() {
  const initialStores = await fetchStoresServer();

  return <StoresClient initialStores={initialStores} />;
}
