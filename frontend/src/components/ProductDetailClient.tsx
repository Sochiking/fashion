"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Star, Heart, Minus, Plus, Truck, RotateCcw, ShieldCheck, ArrowLeft } from "lucide-react";
import { apiClient } from "@/lib/api-client";
import { useStore } from "@/components/StoreProvider";
import { ProductCard } from "@/components/ProductCard";
import type { Product, Review } from "@/types/api";

interface ProductDetailClientProps {
  initialDetail: { product: Product; reviews: Review[]; related: Product[] } | null;
}

export function ProductDetailClient({ initialDetail }: ProductDetailClientProps) {
  const { addToCart, toggleWishlist, cart, showToast } = useStore();

  const product = initialDetail?.product ?? null;
  const [reviews, setReviews] = useState<Review[]>(initialDetail?.reviews ?? []);
  const related = initialDetail?.related ?? [];

  const [activeImage, setActiveImage] = useState<string>(product?.image ?? "");
  const [selectedSize, setSelectedSize] = useState<string>(product?.sizes[0] ?? "M");
  const [selectedColor, setSelectedColor] = useState<string>(
    product?.colors[0]?.name ?? "Default"
  );
  const [quantity, setQuantity] = useState<number>(1);

  const [revName, setRevName] = useState("");
  const [revTitle, setRevTitle] = useState("");
  const [revRating, setRevRating] = useState(5);
  const [revComment, setRevComment] = useState("");
  const [revSubmitting, setRevSubmitting] = useState(false);

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!product) return;
    setRevSubmitting(true);
    try {
      const created = await apiClient.addProductReview(product.slug, {
        authorName: revName,
        rating: revRating,
        title: revTitle,
        comment: revComment,
      });
      setReviews((prev) => [created, ...prev]);
      setRevName("");
      setRevTitle("");
      setRevComment("");
      setRevRating(5);
      showToast("Thank you for your review");
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Could not submit review");
    } finally {
      setRevSubmitting(false);
    }
  };

  if (!product) {
    return (
      <div className="max-w-3xl mx-auto px-6 py-20 text-center space-y-4">
        <h1 className="text-2xl font-bold">Product not found</h1>
        <Link
          href="/shop"
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#141416] text-white text-xs font-semibold"
        >
          <ArrowLeft className="w-4 h-4" /> Back to Shop
        </Link>
      </div>
    );
  }

  const isWishlisted = cart.wishlistIds.includes(product.id);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 space-y-16">
      <div>
        <Link
          href="/shop"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#64666D] hover:text-[#141416] mb-6"
        >
          <ArrowLeft className="w-3.5 h-3.5" /> Back to Collection
        </Link>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          <div className="lg:col-span-7 space-y-4">
            <div className="aspect-[4/4.5] rounded-2xl overflow-hidden bg-[#F6F6F7]">
              <img
                src={activeImage || product.image}
                alt={product.title}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover object-top"
              />
            </div>
            <div className="flex gap-3 overflow-x-auto">
              {product.gallery.map((img, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => setActiveImage(img)}
                  className={`w-20 h-24 rounded-xl overflow-hidden border-2 shrink-0 transition-all ${
                    activeImage === img ? "border-[#E93D61]" : "border-transparent opacity-70"
                  }`}
                >
                  <img
                    src={img}
                    alt={`${product.title} view ${i + 1}`}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover object-top"
                  />
                </button>
              ))}
            </div>
          </div>

          <div className="lg:col-span-5 lg:sticky lg:top-24 space-y-6 bg-[#FAF7F8] p-7 rounded-2xl border border-black/6">
            <div>
              <p className="text-xs font-semibold uppercase tracking-widest text-[#E93D61]">
                {product.subtitle} · SKU {product.sku}
              </p>
              <h1 className="text-2xl sm:text-3xl font-bold mt-1.5">{product.title}</h1>

              <div className="flex items-center gap-3 mt-3">
                <div className="flex items-center gap-1">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star
                      key={i}
                      className={`w-4 h-4 ${
                        i < Math.round(product.rating)
                          ? "fill-[#F59E0B] text-[#F59E0B]"
                          : "text-black/15"
                      }`}
                    />
                  ))}
                </div>
                <span className="text-xs font-medium text-[#64666D] tabular-nums">
                  {product.rating.toFixed(1)} · {product.reviewCount} reviews
                </span>
              </div>

              <div className="flex items-baseline gap-3 mt-4">
                <span className="text-3xl font-bold text-[#141416] tabular-nums">
                  ${product.price.toFixed(2)}
                </span>
                {product.originalPrice > product.price && (
                  <>
                    <span className="text-base text-[#64666D] line-through tabular-nums">
                      ${product.originalPrice.toFixed(2)}
                    </span>
                    <span className="text-xs font-bold text-[#E93D61] tabular-nums">
                      Save {product.discountPercent}%
                    </span>
                  </>
                )}
              </div>
            </div>

            <p className="text-sm text-[#64666D] leading-relaxed">{product.description}</p>

            <div>
              <p className="text-xs font-bold uppercase tracking-wider mb-2.5">
                Color: <span className="text-[#64666D] font-medium">{selectedColor}</span>
              </p>
              <div className="flex items-center gap-2.5">
                {product.colors.map((c) => (
                  <button
                    key={c.name}
                    type="button"
                    onClick={() => setSelectedColor(c.name)}
                    aria-label={c.name}
                    className={`w-8 h-8 rounded-full border-2 transition-transform ${
                      selectedColor === c.name ? "border-[#E93D61] scale-110" : "border-black/15"
                    }`}
                    style={{ backgroundColor: c.hex }}
                  />
                ))}
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-2.5">
                <p className="text-xs font-bold uppercase tracking-wider">
                  Size: <span className="text-[#64666D] font-medium">{selectedSize}</span>
                </p>
                <span className="text-xs text-[#64666D] tabular-nums">
                  {product.stockCount} in stock
                </span>
              </div>
              <div className="flex flex-wrap gap-2">
                {product.sizes.map((sz) => (
                  <button
                    key={sz}
                    type="button"
                    onClick={() => setSelectedSize(sz)}
                    className={`min-w-[46px] px-3.5 py-2 rounded-lg text-xs font-semibold border transition-colors ${
                      selectedSize === sz
                        ? "bg-[#141416] text-white border-[#141416]"
                        : "bg-white border-black/12 hover:border-black"
                    }`}
                  >
                    {sz}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex items-center gap-3 pt-2">
              <div className="inline-flex items-center bg-white border border-black/15 rounded-full">
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  className="p-3 hover:text-[#E93D61]"
                >
                  <Minus className="w-4 h-4" />
                </button>
                <span className="px-4 text-sm font-bold tabular-nums">{quantity}</span>
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.min(10, q + 1))}
                  className="p-3 hover:text-[#E93D61]"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>

              <button
                type="button"
                onClick={() => void addToCart(product.id, selectedSize, selectedColor, quantity)}
                className="flex-1 py-3.5 px-6 rounded-full bg-[#E93D61] text-white text-sm font-bold hover:bg-[#D32B4F] transition-colors"
              >
                Add to Shopping Bag
              </button>

              <button
                type="button"
                onClick={() => void toggleWishlist(product.id)}
                aria-label="Save to wishlist"
                className={`p-3.5 rounded-full border transition-colors ${
                  isWishlisted
                    ? "bg-[#E93D61] border-[#E93D61] text-white"
                    : "bg-white border-black/15 hover:border-[#E93D61]"
                }`}
              >
                <Heart className={`w-4 h-4 ${isWishlisted ? "fill-white" : ""}`} />
              </button>
            </div>

            <div className="pt-4 border-t border-black/8 space-y-2">
              <p className="text-xs font-bold uppercase tracking-wider">Fabric &amp; Care</p>
              <ul className="text-xs text-[#64666D] space-y-1 list-disc list-inside">
                {product.fabricAndCare.map((line, i) => (
                  <li key={i}>{line}</li>
                ))}
              </ul>
            </div>

            <div className="grid grid-cols-3 gap-2 pt-3 border-t border-black/8 text-[11px] text-[#64666D]">
              <div className="flex items-center gap-1.5">
                <Truck className="w-4 h-4 text-[#E93D61] shrink-0" />
                <span>Free over $150</span>
              </div>
              <div className="flex items-center gap-1.5">
                <RotateCcw className="w-4 h-4 text-[#E93D61] shrink-0" />
                <span>30-day returns</span>
              </div>
              <div className="flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-[#E93D61] shrink-0" />
                <span>COD eligible</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <section className="grid grid-cols-1 lg:grid-cols-12 gap-10 pt-8 border-t border-black/8">
        <div className="lg:col-span-7 space-y-5">
          <h2 className="text-2xl font-bold">Customer Reviews ({reviews.length})</h2>
          {reviews.length === 0 ? (
            <p className="text-sm text-[#64666D]">Be the first to review this piece.</p>
          ) : (
            <div className="space-y-4">
              {reviews.map((rev) => (
                <article key={rev.id} className="p-5 rounded-2xl bg-[#FAF7F8] border border-black/5">
                  <div className="flex items-center justify-between gap-4">
                    <p className="text-sm font-bold">{rev.title}</p>
                    <span className="text-xs text-[#64666D] tabular-nums">{rev.createdAt}</span>
                  </div>
                  <div className="flex items-center gap-1 my-2">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star
                        key={i}
                        className={`w-3.5 h-3.5 ${
                          i < rev.rating ? "fill-[#F59E0B] text-[#F59E0B]" : "text-black/15"
                        }`}
                      />
                    ))}
                  </div>
                  <p className="text-sm text-[#141416] leading-relaxed">{rev.comment}</p>
                  <p className="text-xs text-[#64666D] mt-3">
                    {rev.authorName} · {rev.authorRole}
                  </p>
                </article>
              ))}
            </div>
          )}
        </div>

        <div className="lg:col-span-5">
          <form
            onSubmit={handleReviewSubmit}
            className="p-6 rounded-2xl bg-[#FAF7F8] border border-black/6 space-y-4"
          >
            <h3 className="text-lg font-bold">Write a Review</h3>
            <div>
              <label className="block text-xs font-semibold mb-1">Your Name</label>
              <input
                type="text"
                required
                value={revName}
                onChange={(e) => setRevName(e.target.value)}
                placeholder="Clara Moreau"
                className="w-full px-3.5 py-2.5 rounded-lg border border-black/12 bg-white text-sm"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold mb-1">Rating</label>
                <select
                  value={revRating}
                  onChange={(e) => setRevRating(Number(e.target.value))}
                  className="w-full px-3 py-2.5 rounded-lg border border-black/12 bg-white text-sm"
                >
                  <option value={5}>5 Stars</option>
                  <option value={4}>4 Stars</option>
                  <option value={3}>3 Stars</option>
                  <option value={2}>2 Stars</option>
                  <option value={1}>1 Star</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Headline</label>
                <input
                  type="text"
                  required
                  value={revTitle}
                  onChange={(e) => setRevTitle(e.target.value)}
                  placeholder="Tailored fit"
                  className="w-full px-3.5 py-2.5 rounded-lg border border-black/12 bg-white text-sm"
                />
              </div>
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Review</label>
              <textarea
                required
                rows={3}
                value={revComment}
                onChange={(e) => setRevComment(e.target.value)}
                placeholder="Share your thoughts on fabric, sizing, and drape..."
                className="w-full px-3.5 py-2.5 rounded-lg border border-black/12 bg-white text-sm"
              />
            </div>
            <button
              type="submit"
              disabled={revSubmitting}
              className="w-full py-3 rounded-full bg-[#141416] text-white text-xs font-bold hover:bg-[#E93D61] transition-colors disabled:opacity-60"
            >
              {revSubmitting ? "Submitting..." : "Publish Review"}
            </button>
          </form>
        </div>
      </section>

      <section className="pt-8 border-t border-black/8">
        <h2 className="text-2xl font-bold mb-6">Complete the Silhouette</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {related.map((item) => (
            <ProductCard key={item.id} product={item} />
          ))}
        </div>
      </section>
    </div>
  );
}
