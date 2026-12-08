"use client";

import React from "react";
import Link from "next/link";
import { Heart, Eye, ShoppingBag, Star } from "lucide-react";
import { motion } from "motion/react";
import { useStore } from "@/components/StoreProvider";
import type { Product } from "@/types/api";

interface ProductCardProps {
  product: Product;
  variant?: "default" | "compact";
}

export function ProductCard({ product, variant = "default" }: ProductCardProps) {
  const { addToCart, toggleWishlist, openQuickView, cart } = useStore();
  const isWishlisted = cart.wishlistIds.includes(product.id);

  if (variant === "compact") {
    return (
      <motion.div
        whileHover={{ y: -2 }}
        transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
        className="group flex items-center gap-3.5 p-3 rounded-xl bg-white border border-black/6 hover:shadow-md hover:border-[#E93D61]/25 transition-all duration-200"
      >
        <Link
          href={`/shop/${product.slug}`}
          className="w-20 h-20 rounded-lg overflow-hidden bg-[#F6F6F7] shrink-0"
        >
          <img
            src={product.image}
            alt={product.title}
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover object-top group-hover:scale-105 transition-transform duration-300"
          />
        </Link>
        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between gap-2">
            <span className="text-sm font-bold text-[#141416] tabular-nums">
              ${product.price.toFixed(2)}
            </span>
            <button
              type="button"
              onClick={() =>
                void addToCart(
                  product.id,
                  product.sizes[0] ?? "M",
                  product.colors[0]?.name ?? "Default",
                  1
                )
              }
              aria-label={`Quick add ${product.title}`}
              className="p-1.5 rounded-full text-[#64666D] hover:bg-[#E93D61] hover:text-white active:scale-90 transition-all"
            >
              <ShoppingBag className="w-3.5 h-3.5" />
            </button>
          </div>
          <Link
            href={`/shop/${product.slug}`}
            className="block text-sm font-semibold text-[#141416] hover:text-[#E93D61] truncate mt-0.5"
          >
            {product.title}
          </Link>
          <p className="text-[11px] font-medium text-[#64666D] uppercase tracking-wide mt-0.5 truncate">
            {product.subtitle}
          </p>
          <div className="flex items-center gap-1 mt-1">
            {Array.from({ length: 5 }).map((_, idx) => (
              <Star
                key={idx}
                className={`w-3 h-3 ${
                  idx < Math.round(product.rating)
                    ? "fill-[#F59E0B] text-[#F59E0B]"
                    : "text-black/15"
                }`}
              />
            ))}
            <span className="text-[11px] text-[#64666D] ml-1 tabular-nums">
              ({product.reviewCount})
            </span>
          </div>
        </div>
      </motion.div>
    );
  }

  return (
    <motion.article
      whileHover={{ y: -4 }}
      transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
      className="group bg-white rounded-xl border border-black/6 overflow-hidden transition-shadow duration-200 hover:shadow-xl flex flex-col"
    >
      <div className="relative aspect-[4/4.3] bg-white overflow-hidden">
        <Link href={`/shop/${product.slug}`} className="block w-full h-full">
          <img
            src={product.image}
            alt={product.title}
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover object-top group-hover:scale-105 transition-transform duration-300"
          />
        </Link>

        {product.discountPercent > 0 && (
          <span className="absolute top-3 right-3 bg-[#141416] text-white text-[11px] font-semibold px-2 py-0.5 rounded-md tabular-nums">
            -{product.discountPercent}% OFF
          </span>
        )}

        <div className="absolute bottom-3 left-3 right-3 flex items-center justify-center gap-2 opacity-0 translate-y-2 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-200">
          <button
            type="button"
            onClick={() => openQuickView(product)}
            aria-label={`Quick view ${product.title}`}
            className="w-9 h-9 rounded-full bg-white text-[#141416] shadow-md flex items-center justify-center hover:bg-[#141416] hover:text-white transition-colors"
          >
            <Eye className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() =>
              void addToCart(
                product.id,
                product.sizes[0] ?? "M",
                product.colors[0]?.name ?? "Default",
                1
              )
            }
            className="flex-1 h-9 px-3 rounded-full bg-[#141416] text-white text-xs font-semibold shadow-md hover:bg-[#E93D61] active:scale-95 transition-all whitespace-nowrap"
          >
            Add to Bag
          </button>
          <button
            type="button"
            onClick={() => void toggleWishlist(product.id)}
            aria-label={`Save ${product.title} to wishlist`}
            className={`w-9 h-9 rounded-full shadow-md flex items-center justify-center transition-colors ${
              isWishlisted
                ? "bg-[#E93D61] text-white"
                : "bg-white text-[#141416] hover:bg-[#E93D61] hover:text-white"
            }`}
          >
            <Heart className={`w-4 h-4 ${isWishlisted ? "fill-white" : ""}`} />
          </button>
        </div>
      </div>

      <div className="p-4 flex-1 flex flex-col justify-between border-t border-black/5">
        <div>
          <div className="flex items-baseline justify-between gap-2">
            <span className="text-base font-bold text-[#141416] tabular-nums">
              ${product.price.toFixed(2)}
            </span>
            {product.originalPrice > product.price && (
              <span className="text-xs text-[#64666D] line-through tabular-nums">
                ${product.originalPrice.toFixed(2)}
              </span>
            )}
          </div>
          <Link
            href={`/shop/${product.slug}`}
            className="block text-sm font-semibold text-[#141416] hover:text-[#E93D61] mt-1 truncate"
          >
            {product.title}
          </Link>
        </div>
        <p className="text-[11px] font-medium text-[#64666D] uppercase tracking-wider mt-1.5 truncate">
          {product.subtitle}
        </p>
      </div>
    </motion.article>
  );
}
