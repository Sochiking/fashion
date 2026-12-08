import React, { Suspense } from "react";
import { ShopClient, type ShopLayout } from "@/components/ShopClient";
import { fetchCatalogServer } from "@/lib/server-fetch";
import type { ProductTabFilter, SortOption } from "@/types/api";

export const dynamic = "force-dynamic";

interface ShopPageProps {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

function readParam(val: string | string[] | undefined): string | undefined {
  if (Array.isArray(val)) return val[0];
  return val;
}

export default async function ShopPage({ searchParams }: ShopPageProps) {
  const sp = await searchParams;
  const layout = (readParam(sp.layout) as ShopLayout | undefined) ?? "left-sidebar";
  const category = readParam(sp.category) ?? "all";
  const q = readParam(sp.q) ?? "";
  const sort = (readParam(sp.sort) as SortOption | undefined) ?? "featured";
  const tab = readParam(sp.tab) as ProductTabFilter | undefined;
  const flashSale = readParam(sp.filter) === "flash-sale";
  const summerEdit = readParam(sp.summerEdit) === "true";

  const initialCatalog = await fetchCatalogServer({
    category: category === "all" ? undefined : category,
    q: q || undefined,
    sort,
    tab,
    flashSale: flashSale || undefined,
    summerEdit: summerEdit || undefined,
    page: 1,
    pageSize: 12,
  });

  return (
    <Suspense fallback={null}>
      <ShopClient
        initialCatalog={initialCatalog}
        initialLayout={layout}
        initialCategory={category}
        initialQuery={q}
        initialSort={sort}
        initialTab={tab}
        initialFlash={flashSale}
        initialSummer={summerEdit}
      />
    </Suspense>
  );
}
