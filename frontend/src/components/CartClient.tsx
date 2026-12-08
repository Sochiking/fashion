"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Minus, Plus, Trash2, ArrowRight, Tag, ShoppingBag } from "lucide-react";
import { useStore } from "@/components/StoreProvider";
import { ProductCard } from "@/components/ProductCard";
import type { Product } from "@/types/api";

interface CartClientProps {
  recommendedProducts: Product[];
}

export function CartClient({ recommendedProducts }: CartClientProps) {
  const { cart, updateQuantity, removeItem, applyPromo, removePromo, isSyncing, showToast } =
    useStore();
  const [promoInput, setPromoInput] = useState("");
  const [promoError, setPromoError] = useState<string | null>(null);

  const handlePromoSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!promoInput.trim()) return;
    setPromoError(null);
    try {
      await applyPromo(promoInput.trim());
      setPromoInput("");
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Invalid code";
      setPromoError(msg);
      showToast(msg);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 space-y-12">
      <div>
        <p className="text-xs font-semibold uppercase tracking-widest text-[#E93D61]">
          Glamics Bag
        </p>
        <h1 className="text-3xl font-bold tracking-tight mt-1">
          Shopping Cart ({cart.itemCount})
        </h1>
      </div>

      {cart.items.length === 0 ? (
        <div className="space-y-12">
          <div className="rounded-2xl bg-[#FAF7F8] p-12 text-center space-y-4 border border-black/5">
            <div className="w-16 h-16 rounded-full bg-white mx-auto flex items-center justify-center shadow-sm">
              <ShoppingBag className="w-7 h-7 text-[#E93D61]" />
            </div>
            <h2 className="text-xl font-bold">Your shopping bag is currently empty</h2>
            <p className="text-sm text-[#64666D] max-w-md mx-auto">
              Explore our Summer Collection, tailored knitwear, or assemble a custom look in the
              Virtual Dressing Room.
            </p>
            <div className="flex flex-wrap justify-center gap-3 pt-2">
              <Link
                href="/shop"
                className="px-6 py-3 rounded-full bg-[#E93D61] text-white text-xs font-bold hover:bg-[#D32B4F] transition-colors"
              >
                Shop Collection
              </Link>
              <Link
                href="/dressing"
                className="px-6 py-3 rounded-full border border-[#141416] text-xs font-bold hover:bg-black/5 transition-colors"
              >
                Virtual Dressing
              </Link>
            </div>
          </div>

          <section className="space-y-5">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-bold">Recommended Atelier Pieces</h2>
              <Link href="/shop" className="text-xs font-bold text-[#E93D61] hover:underline">
                View All →
              </Link>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {recommendedProducts.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          </section>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-8 bg-white rounded-2xl border border-black/8 divide-y divide-black/6">
            {cart.items.map((item) => (
              <div key={item.itemKey} className="p-5 sm:p-6 flex flex-col sm:flex-row gap-5">
                <Link
                  href={`/shop/${item.slug}`}
                  className="w-24 h-28 rounded-xl overflow-hidden bg-[#F6F6F7] shrink-0"
                >
                  <img
                    src={item.image}
                    alt={item.title}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover object-top"
                  />
                </Link>
                <div className="flex-1 flex flex-col justify-between gap-4">
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <p className="text-[11px] font-semibold uppercase tracking-wider text-[#64666D]">
                        {item.subtitle}
                      </p>
                      <Link
                        href={`/shop/${item.slug}`}
                        className="text-base font-bold hover:text-[#E93D61] transition-colors"
                      >
                        {item.title}
                      </Link>
                      <p className="text-xs text-[#64666D] mt-1">
                        Size: <strong className="text-[#141416]">{item.size}</strong> · Color:{" "}
                        <strong className="text-[#141416]">{item.color}</strong>
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => void removeItem(item.itemKey)}
                      aria-label={`Remove ${item.title}`}
                      className="p-2 text-[#64666D] hover:text-[#E93D61]"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="flex items-center justify-between">
                    <div className="inline-flex items-center border border-black/15 rounded-full">
                      <button
                        type="button"
                        disabled={isSyncing}
                        onClick={() => void updateQuantity(item.itemKey, item.quantity - 1)}
                        className="p-2 hover:text-[#E93D61]"
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                      <span className="px-3.5 text-xs font-bold tabular-nums">{item.quantity}</span>
                      <button
                        type="button"
                        disabled={isSyncing}
                        onClick={() => void updateQuantity(item.itemKey, item.quantity + 1)}
                        className="p-2 hover:text-[#E93D61]"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    <div className="text-right">
                      <p className="text-base font-bold tabular-nums">
                        ${item.lineTotal.toFixed(2)}
                      </p>
                      <p className="text-xs text-[#64666D] tabular-nums">
                        ${item.unitPrice.toFixed(2)} each
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <aside className="lg:col-span-4 rounded-2xl bg-[#FAF7F8] border border-black/6 p-6 space-y-6">
            <h2 className="text-lg font-bold">Order Summary</h2>

            <form onSubmit={handlePromoSubmit} className="space-y-2">
              <label className="block text-xs font-semibold text-[#64666D]">
                Promo Code (Try GLAMICS25, SUMMER30, FLASH15)
              </label>
              <div className="flex gap-2">
                <div className="relative flex-1">
                  <Tag className="w-4 h-4 text-[#64666D] absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={promoInput}
                    onChange={(e) => setPromoInput(e.target.value)}
                    placeholder="Enter promo code"
                    className="w-full pl-9 pr-3 py-2 text-sm rounded-full border border-black/12 bg-white focus:outline-none focus:border-[#E93D61]"
                  />
                </div>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-full bg-[#141416] text-white text-xs font-bold hover:bg-[#E93D61] transition-colors"
                >
                  Apply
                </button>
              </div>
              {promoError && <p className="text-xs text-[#E93D61] font-medium">{promoError}</p>}
              {cart.discountCode && (
                <div className="flex items-center justify-between text-xs bg-white px-3 py-2 rounded-lg border border-black/8">
                  <span className="font-semibold text-[#E93D61]">
                    Active code: {cart.discountCode}
                  </span>
                  <button
                    type="button"
                    onClick={() => void removePromo()}
                    className="text-[#64666D] hover:text-[#141416] underline"
                  >
                    Remove
                  </button>
                </div>
              )}
            </form>

            <div className="space-y-2.5 text-sm pt-2 border-t border-black/8">
              <div className="flex justify-between text-[#64666D]">
                <span>Subtotal</span>
                <span className="font-semibold text-[#141416] tabular-nums">
                  ${cart.subtotal.toFixed(2)}
                </span>
              </div>
              {cart.discountAmount > 0 && (
                <div className="flex justify-between text-[#E93D61]">
                  <span>Discount ({cart.discountCode})</span>
                  <span className="font-semibold tabular-nums">
                    -${cart.discountAmount.toFixed(2)}
                  </span>
                </div>
              )}
              <div className="flex justify-between text-[#64666D]">
                <span>Shipping</span>
                <span className="font-semibold text-[#141416] tabular-nums">
                  {cart.shippingFee === 0 ? "Free" : `$${cart.shippingFee.toFixed(2)}`}
                </span>
              </div>
              <div className="flex justify-between text-[#64666D]">
                <span>Estimated Tax (8%)</span>
                <span className="font-semibold text-[#141416] tabular-nums">
                  ${cart.taxAmount.toFixed(2)}
                </span>
              </div>
              <div className="flex justify-between text-lg font-bold pt-3 border-t border-black/10">
                <span>Total</span>
                <span className="tabular-nums">${cart.total.toFixed(2)}</span>
              </div>
            </div>

            <Link
              href="/checkout"
              className="w-full py-3.5 px-6 rounded-full bg-[#E93D61] text-white text-sm font-bold flex items-center justify-center gap-2 hover:bg-[#D32B4F] transition-colors"
            >
              <span>Proceed to Checkout</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </aside>
        </div>
      )}
    </div>
  );
}
