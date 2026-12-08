import React from "react";
import { DressingClient } from "@/components/DressingClient";
import { fetchCatalogServer, fetchOutfitsServer } from "@/lib/server-fetch";

export const dynamic = "force-dynamic";

export default async function DressingPage() {
  const [presets, catalog] = await Promise.all([
    fetchOutfitsServer(),
    fetchCatalogServer({ pageSize: 24 }),
  ]);

  return <DressingClient initialPresets={presets} initialProducts={catalog.items} />;
}
