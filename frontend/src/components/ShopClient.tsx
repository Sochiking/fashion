"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { SlidersHorizontal, LayoutGrid, PanelLeft, PanelRight, Columns, X, Search } from "lucide-react";
import { ProductCard } from "@/components/ProductCard";
import { apiClient } from "@/lib/api-client";
import type { CatalogResponse, ProductTabFilter, SortOption } from "@/types/api";

export type ShopLayout = "left-sidebar" | "right-sidebar" | "full-width" | "sideshelf";

interface ShopClientProps {
  initialCatalog: CatalogResponse;
  initialLayout: ShopLayout;
  initialCategory: string;
  initialQuery: string;
  initialSort: SortOption;
  initialTab?: ProductTabFilter;
  initialFlash: boolean;
  initialSummer: boolean;
}

export function ShopClient({
  initialCatalog,
  initialLayout,
  initialCategory,
  initialQuery,
  initialSort,
  initialTab,
  initialFlash,
  initialSummer,
}: ShopClientProps) {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [layout, setLayout] = useState<ShopLayout>(initialLayout);
  const [category, setCategory] = useState<string>(initialCategory);
  const [searchTerm, setSearchTerm] = useState<string>(initialQuery);
  const [selectedSize, setSelectedSize] = useState<string>("");
  const [maxPrice, setMaxPrice] = useState<number>(250);
  const [sort, setSort] = useState<SortOption>(initialSort);
  const [flashOnly, setFlashOnly] = useState<boolean>(initialFlash);
  const [summerOnly, setSummerOnly] = useState<boolean>(initialSummer);
  const [page, setPage] = useState<number>(1);
  const [sideshelfOpen, setSideshelfOpen] = useState(false);

  const [catalog, setCatalog] = useState<CatalogResponse>(initialCatalog);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const isFirstRender = useRef(true);

  useEffect(() => {
    setLayout((searchParams.get("layout") as ShopLayout | null) ?? initialLayout);
    setCategory(searchParams.get("category") ?? initialCategory);
    setSearchTerm(searchParams.get("q") ?? initialQuery);
    setFlashOnly(searchParams.get("filter") === "flash-sale");
    setSummerOnly(searchParams.get("summerEdit") === "true");
    setPage(1);
  }, [searchParams, initialLayout, initialCategory, initialQuery]);

  const loadCatalog = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await apiClient.getProducts({
        category: category === "all" ? undefined : category,
        tab: initialTab,
        q: searchTerm.trim() || undefined,
        sort,
        maxPrice,
        size: selectedSize || undefined,
        flashSale: flashOnly || undefined,
        summerEdit: summerOnly || undefined,
        page,
        pageSize: 12,
      });
      setCatalog(res);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to load catalog");
    } finally {
      setLoading(false);
    }
  }, [category, initialTab, searchTerm, sort, maxPrice, selectedSize, flashOnly, summerOnly, page]);

  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }
    void loadCatalog();
  }, [loadCatalog]);

  const clearFilters = () => {
    setCategory("all");
    setSearchTerm("");
    setSelectedSize("");
    setMaxPrice(250);
    setSort("featured");
    setFlashOnly(false);
    setSummerOnly(false);
    setPage(1);
    router.replace("/shop");
  };

  const FilterPanel = (
    <div className="space-y-7">
      <div>
        <h3 className="text-xs font-bold uppercase tracking-wider text-[#141416] mb-3">
          Search Catalog
        </h3>
        <div className="relative">
          <Search className="w-4 h-4 text-[#64666D] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            value={searchTerm}
            onChange={(e) => {
              setSearchTerm(e.target.value);
              setPage(1);
            }}
            placeholder="Filter by keyword..."
            className="w-full pl-9 pr-3 py-2 text-sm rounded-lg border border-black/12 focus:outline-none focus:border-[#E93D61]"
          />
        </div>
      </div>

      <div>
        <h3 className="text-xs font-bold uppercase tracking-wider text-[#141416] mb-3">
          Categories
        </h3>
        <div className="space-y-1.5">
          <button
            type="button"
            onClick={() => {
              setCategory("all");
              setPage(1);
            }}
            className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-sm transition-colors ${
              category === "all"
                ? "bg-[#141416] text-white font-semibold"
                : "text-[#64666D] hover:bg-black/5 hover:text-[#141416]"
            }`}
          >
            <span>All Collections</span>
          </button>
          {catalog.facets.categories.map((cat) => (
            <button
              key={cat.key}
              type="button"
              onClick={() => {
                setCategory(cat.key);
                setPage(1);
              }}
              className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-sm transition-colors ${
                category === cat.key
                  ? "bg-[#141416] text-white font-semibold"
                  : "text-[#64666D] hover:bg-black/5 hover:text-[#141416]"
              }`}
            >
              <span>{cat.label}</span>
              <span className="text-xs opacity-75 tabular-nums">{cat.count}</span>
            </button>
          ))}
        </div>
      </div>

      <div>
        <div className="flex items-center justify-between mb-2">
          <h3 className="text-xs font-bold uppercase tracking-wider text-[#141416]">Max Price</h3>
          <span className="text-xs font-semibold text-[#E93D61] tabular-nums">${maxPrice}</span>
        </div>
        <input
          type="range"
          min={50}
          max={250}
          step={10}
          value={maxPrice}
          onChange={(e) => {
            setMaxPrice(Number(e.target.value));
            setPage(1);
          }}
          className="w-full accent-[#E93D61]"
        />
      </div>

      <div>
        <h3 className="text-xs font-bold uppercase tracking-wider text-[#141416] mb-3">Size</h3>
        <div className="flex flex-wrap gap-2">
          {["XS", "S", "M", "L", "XL", "One Size"].map((sz) => (
            <button
              key={sz}
              type="button"
              onClick={() => {
                setSelectedSize((prev) => (prev === sz ? "" : sz));
                setPage(1);
              }}
              className={`px-3 py-1.5 text-xs font-semibold rounded-md border transition-colors ${
                selectedSize === sz
                  ? "bg-[#E93D61] text-white border-[#E93D61]"
                  : "border-black/12 text-[#141416] hover:border-black"
              }`}
            >
              {sz}
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-2.5 pt-2 border-t border-black/8">
        <label className="flex items-center gap-2.5 text-sm cursor-pointer">
          <input
            type="checkbox"
            checked={flashOnly}
            onChange={(e) => {
              setFlashOnly(e.target.checked);
              setPage(1);
            }}
            className="accent-[#E93D61] w-4 h-4"
          />
          <span>Flash Sale Only</span>
        </label>
        <label className="flex items-center gap-2.5 text-sm cursor-pointer">
          <input
            type="checkbox"
            checked={summerOnly}
            onChange={(e) => {
              setSummerOnly(e.target.checked);
              setPage(1);
            }}
            className="accent-[#E93D61] w-4 h-4"
          />
          <span>Summer Edit Only</span>
        </label>
      </div>

      <button
        type="button"
        onClick={clearFilters}
        className="w-full py-2.5 px-4 text-xs font-semibold border border-black/15 rounded-full hover:bg-black/5 transition-colors"
      >
        Reset All Filters
      </button>
    </div>
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10">
      <div className="rounded-2xl bg-[#FAF7F8] p-7 sm:p-10 mb-8 flex flex-col md:flex-row md:items-center justify-between gap-6 border border-black/5">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-[#E93D61]">
            Glamics Atelier Catalog
          </p>
          <h1 className="text-3xl sm:text-4xl font-bold tracking-tight mt-1">
            {category === "all" ? "Shop All Collections" : `${category.toUpperCase()} Collection`}
          </h1>
          <p className="text-sm text-[#64666D] mt-2">
            Server-filtered apparel, knitwear, footwear, and jewellery with real-time pricing.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {[
            { key: "left-sidebar" as const, label: "Left Sidebar", icon: PanelLeft },
            { key: "right-sidebar" as const, label: "Right Sidebar", icon: PanelRight },
            { key: "sideshelf" as const, label: "Sideshelf", icon: SlidersHorizontal },
            { key: "full-width" as const, label: "Full Width", icon: LayoutGrid },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.key}
                type="button"
                onClick={() => {
                  setLayout(item.key);
                  if (item.key === "sideshelf") setSideshelfOpen(true);
                }}
                className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-full text-xs font-semibold border transition-colors ${
                  layout === item.key
                    ? "bg-[#141416] text-white border-[#141416]"
                    : "bg-white text-[#141416] border-black/10 hover:border-black"
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-4 pb-6 mb-6 border-b border-black/8">
        <div className="flex items-center gap-3">
          {(layout === "sideshelf" || layout === "full-width") && (
            <button
              type="button"
              onClick={() => setSideshelfOpen(true)}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#141416] text-white text-xs font-semibold hover:bg-[#E93D61] transition-colors"
            >
              <Columns className="w-3.5 h-3.5" />
              <span>Filter Shelf</span>
            </button>
          )}
          <p className="text-sm text-[#64666D] tabular-nums">
            Showing <strong className="text-[#141416]">{catalog.items.length}</strong> of{" "}
            <strong className="text-[#141416]">{catalog.total}</strong> products
          </p>
        </div>

        <div className="flex items-center gap-3">
          <label htmlFor="sort-select" className="text-xs font-semibold text-[#64666D]">
            Sort by:
          </label>
          <select
            id="sort-select"
            value={sort}
            onChange={(e) => {
              setSort(e.target.value as SortOption);
              setPage(1);
            }}
            className="px-3.5 py-2 rounded-full border border-black/12 text-xs font-semibold bg-white focus:outline-none focus:border-[#E93D61]"
          >
            <option value="featured">Featured</option>
            <option value="price-asc">Price: Low to High</option>
            <option value="price-desc">Price: High to Low</option>
            <option value="rating">Top Rated</option>
            <option value="newest">Newest Arrivals</option>
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {layout === "left-sidebar" && (
          <aside className="lg:col-span-3 p-6 rounded-2xl bg-[#FAF7F8] border border-black/6">
            {FilterPanel}
          </aside>
        )}

        <div
          className={
            layout === "left-sidebar" || layout === "right-sidebar"
              ? "lg:col-span-9"
              : "lg:col-span-12"
          }
        >
          {error ? (
            <div className="p-8 rounded-2xl bg-[#FAF7F8] text-center space-y-3">
              <p className="text-sm font-semibold text-[#E93D61]">{error}</p>
              <button
                type="button"
                onClick={() => void loadCatalog()}
                className="px-4 py-2 rounded-full bg-[#141416] text-white text-xs font-semibold"
              >
                Retry
              </button>
            </div>
          ) : catalog.items.length === 0 && !loading ? (
            <div className="p-14 rounded-2xl bg-[#FAF7F8] text-center space-y-3">
              <p className="text-lg font-bold">No matching pieces found</p>
              <p className="text-sm text-[#64666D]">
                Try broadening your price ceiling or clearing active category filters.
              </p>
              <button
                type="button"
                onClick={clearFilters}
                className="mt-2 px-5 py-2.5 rounded-full bg-[#E93D61] text-white text-xs font-semibold"
              >
                Reset Filters
              </button>
            </div>
          ) : (
            <>
              <div
                className={`grid grid-cols-1 sm:grid-cols-2 gap-6 transition-opacity ${
                  loading ? "opacity-60" : "opacity-100"
                } ${
                  layout === "full-width" || layout === "sideshelf"
                    ? "lg:grid-cols-4"
                    : "lg:grid-cols-3"
                }`}
              >
                {catalog.items.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>

              {catalog.totalPages > 1 && (
                <div className="mt-10 flex items-center justify-center gap-2">
                  {Array.from({ length: catalog.totalPages }).map((_, idx) => {
                    const p = idx + 1;
                    return (
                      <button
                        key={p}
                        type="button"
                        onClick={() => setPage(p)}
                        className={`w-9 h-9 rounded-full text-xs font-bold tabular-nums transition-colors ${
                          catalog.page === p
                            ? "bg-[#E93D61] text-white"
                            : "border border-black/12 hover:border-black"
                        }`}
                      >
                        {p}
                      </button>
                    );
                  })}
                </div>
              )}
            </>
          )}
        </div>

        {layout === "right-sidebar" && (
          <aside className="lg:col-span-3 p-6 rounded-2xl bg-[#FAF7F8] border border-black/6">
            {FilterPanel}
          </aside>
        )}
      </div>

      {sideshelfOpen && (
        <div className="fixed inset-0 z-50 flex">
          <div
            className="fixed inset-0 bg-black/45 backdrop-blur-[2px]"
            onClick={() => setSideshelfOpen(false)}
          />
          <aside className="relative z-10 w-full max-w-sm bg-white h-full overflow-y-auto p-6 shadow-2xl">
            <div className="flex items-center justify-between pb-4 mb-6 border-b border-black/8">
              <h2 className="text-base font-bold">Filter Collection</h2>
              <button
                type="button"
                onClick={() => setSideshelfOpen(false)}
                className="p-2 rounded-full hover:bg-black/5"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            {FilterPanel}
          </aside>
        </div>
      )}
    </div>
  );
}
