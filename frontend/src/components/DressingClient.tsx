"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Sparkles, Check, ShoppingBag, ArrowRight } from "lucide-react";
import { apiClient } from "@/lib/api-client";
import { useStore } from "@/components/StoreProvider";
import type { DressingOutfitPreset, Product } from "@/types/api";

interface DressingClientProps {
  initialPresets: DressingOutfitPreset[];
  initialProducts: Product[];
}

export function DressingClient({ initialPresets, initialProducts }: DressingClientProps) {
  const { refreshCart, openCartDrawer, showToast } = useStore();
  const [selectedIds, setSelectedIds] = useState<string[]>(
    initialPresets[0]?.productIds ?? initialProducts.slice(0, 3).map((p) => p.id)
  );
  const [selectedSizes, setSelectedSizes] = useState<Record<string, string>>({});
  const [bundling, setBundling] = useState(false);

  const togglePiece = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const applyPreset = (preset: DressingOutfitPreset) => {
    setSelectedIds(preset.productIds);
    showToast(`Loaded "${preset.name}" look`);
  };

  const selectedProducts = initialProducts.filter((p) => selectedIds.includes(p.id));
  const rawTotal = selectedProducts.reduce((sum, p) => sum + p.price, 0);
  const bundleEligible = selectedProducts.length >= 2;
  const discountedTotal = bundleEligible ? rawTotal * 0.85 : rawTotal;

  const handleAddCompleteLook = async () => {
    if (selectedIds.length === 0) return;
    setBundling(true);
    try {
      await apiClient.addBundleToCart({
        productIds: selectedIds,
        sizes: selectedSizes,
      });
      await refreshCart();
      openCartDrawer();
      showToast("Complete look added with 15% atelier bundle savings");
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Could not add bundle");
    } finally {
      setBundling(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 space-y-12">
      <div className="rounded-2xl bg-[#FAF4F6] p-8 sm:p-10 border border-black/5 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold uppercase tracking-widest text-[#E93D61]">
            Glamics Atelier Studio
          </p>
          <h1 className="text-3xl sm:text-4xl font-bold tracking-tight mt-1">
            Virtual Dressing &amp; Look Builder
          </h1>
          <p className="text-sm text-[#64666D] mt-2 leading-relaxed">
            Pair knitwear, tailored outerwear, and accessories into a cohesive capsule look. Combine
            any two or more pieces to unlock automatic 15% atelier bundle pricing (ATELIER15).
          </p>
        </div>
        <Link
          href="/shop"
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full border border-[#141416] text-xs font-semibold hover:bg-[#141416] hover:text-white transition-colors self-start lg:self-auto"
        >
          Browse Full Catalog <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </div>

      <section className="space-y-4">
        <h2 className="text-lg font-bold">Curated Stylist Presets</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {initialPresets.map((preset) => (
            <button
              key={preset.id}
              type="button"
              onClick={() => applyPreset(preset)}
              className="text-left p-6 rounded-2xl bg-white border border-black/10 hover:border-[#E93D61] hover:shadow-md transition-all space-y-2"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-[#E93D61] uppercase tracking-wider">
                  {preset.occasion}
                </span>
                <span className="text-xs font-bold text-[#141416] tabular-nums">
                  -{preset.bundleDiscountPercent}% Bundle
                </span>
              </div>
              <h3 className="text-base font-bold">{preset.name}</h3>
              <p className="text-xs text-[#64666D] leading-relaxed">{preset.stylistNote}</p>
            </button>
          ))}
        </div>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-8">
          <h2 className="text-lg font-bold mb-4">Select Garments &amp; Accessories</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
            {initialProducts.map((product) => {
              const isSelected = selectedIds.includes(product.id);
              return (
                <div
                  key={product.id}
                  className={`rounded-2xl border overflow-hidden transition-all bg-white ${
                    isSelected ? "border-[#E93D61] ring-2 ring-[#E93D61]/20" : "border-black/8"
                  }`}
                >
                  <div
                    onClick={() => togglePiece(product.id)}
                    className="relative aspect-[4/4.2] bg-[#F6F6F7] cursor-pointer overflow-hidden"
                  >
                    <img
                      src={product.image}
                      alt={product.title}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover object-top"
                    />
                    <span
                      className={`absolute top-3 right-3 w-7 h-7 rounded-full flex items-center justify-center shadow ${
                        isSelected ? "bg-[#E93D61] text-white" : "bg-white text-[#141416]"
                      }`}
                    >
                      {isSelected ? <Check className="w-4 h-4" /> : <span className="text-sm">+</span>}
                    </span>
                  </div>
                  <div className="p-3.5 space-y-2">
                    <p className="text-sm font-semibold truncate">{product.title}</p>
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-bold text-[#E93D61] tabular-nums">
                        ${product.price.toFixed(2)}
                      </span>
                      <select
                        value={selectedSizes[product.id] ?? product.sizes[0] ?? "M"}
                        onChange={(e) =>
                          setSelectedSizes((prev) => ({
                            ...prev,
                            [product.id]: e.target.value,
                          }))
                        }
                        aria-label={`Select size for ${product.title}`}
                        className="text-xs border border-black/15 rounded-md px-2 py-1 bg-white"
                      >
                        {product.sizes.map((sz) => (
                          <option key={sz} value={sz}>
                            {sz}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <aside className="lg:col-span-4 lg:sticky lg:top-24 p-6 rounded-2xl bg-[#141416] text-white space-y-5">
          <div className="flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-[#E93D61]" />
            <h2 className="text-lg font-bold">Your Curated Look ({selectedProducts.length})</h2>
          </div>

          {selectedProducts.length === 0 ? (
            <p className="text-sm text-white/70">
              Select two or more garments on the left to assemble your custom Glamics outfit.
            </p>
          ) : (
            <div className="space-y-3 max-h-80 overflow-y-auto pr-1">
              {selectedProducts.map((item) => (
                <div
                  key={item.id}
                  className="flex items-center justify-between gap-3 p-2.5 rounded-xl bg-white/8"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <img
                      src={item.image}
                      alt={item.title}
                      referrerPolicy="no-referrer"
                      className="w-11 h-12 rounded-lg object-cover shrink-0"
                    />
                    <div className="min-w-0">
                      <p className="text-xs font-semibold truncate">{item.title}</p>
                      <p className="text-[11px] text-white/60">
                        Size {selectedSizes[item.id] ?? item.sizes[0]}
                      </p>
                    </div>
                  </div>
                  <span className="text-xs font-bold tabular-nums shrink-0">
                    ${item.price.toFixed(2)}
                  </span>
                </div>
              ))}
            </div>
          )}

          <div className="pt-4 border-t border-white/15 space-y-2 text-sm">
            <div className="flex justify-between text-white/70">
              <span>Combined Value</span>
              <span className="tabular-nums">${rawTotal.toFixed(2)}</span>
            </div>
            {bundleEligible && (
              <div className="flex justify-between text-[#E93D61]">
                <span>Atelier Bundle (15% Off)</span>
                <span className="tabular-nums">-${(rawTotal - discountedTotal).toFixed(2)}</span>
              </div>
            )}
            <div className="flex justify-between text-base font-bold pt-2 border-t border-white/15">
              <span>Look Total</span>
              <span className="tabular-nums">${discountedTotal.toFixed(2)}</span>
            </div>
          </div>

          <button
            type="button"
            disabled={selectedIds.length === 0 || bundling}
            onClick={() => void handleAddCompleteLook()}
            className="w-full py-3.5 px-5 rounded-full bg-[#E93D61] text-white text-xs font-bold flex items-center justify-center gap-2 hover:bg-[#D32B4F] transition-colors disabled:opacity-50"
          >
            <ShoppingBag className="w-4 h-4" />
            <span>{bundling ? "Adding Look..." : "Add Complete Look to Bag"}</span>
          </button>
        </aside>
      </div>
    </div>
  );
}
