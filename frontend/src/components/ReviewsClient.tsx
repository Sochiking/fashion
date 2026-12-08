"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Star, Quote } from "lucide-react";
import { apiClient } from "@/lib/api-client";
import type { Review } from "@/types/api";

interface ReviewsClientProps {
  initialReviews: Review[];
}

export function ReviewsClient({ initialReviews }: ReviewsClientProps) {
  const [reviews, setReviews] = useState<Review[]>(initialReviews);
  const [ratingFilter, setRatingFilter] = useState<number | undefined>(undefined);
  const [loading, setLoading] = useState(false);
  const isFirstRender = useRef(true);

  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }
    setLoading(true);
    apiClient
      .listReviews(ratingFilter)
      .then((res) => setReviews(res))
      .finally(() => setLoading(false));
  }, [ratingFilter]);

  const avgRating =
    reviews.length > 0
      ? (reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length).toFixed(1)
      : "4.9";

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 space-y-10">
      <div className="rounded-2xl bg-[#FAF7F8] p-8 sm:p-10 border border-black/5 flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-[#E93D61]">
            Verified Community
          </p>
          <h1 className="text-3xl sm:text-4xl font-bold tracking-tight mt-1">
            Customer Product Reviews
          </h1>
          <p className="text-sm text-[#64666D] mt-2">
            Average rating <strong className="text-[#141416] tabular-nums">{avgRating} / 5.0</strong>{" "}
            across verified atelier purchases.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setRatingFilter(undefined)}
            className={`px-4 py-2 rounded-full text-xs font-semibold ${
              ratingFilter === undefined
                ? "bg-[#141416] text-white"
                : "bg-white border border-black/10"
            }`}
          >
            All Ratings
          </button>
          {[5, 4, 3].map((stars) => (
            <button
              key={stars}
              type="button"
              onClick={() => setRatingFilter(stars)}
              className={`px-4 py-2 rounded-full text-xs font-semibold tabular-nums ${
                ratingFilter === stars
                  ? "bg-[#E93D61] text-white"
                  : "bg-white border border-black/10"
              }`}
            >
              {stars} Stars
            </button>
          ))}
        </div>
      </div>

      {reviews.length === 0 && !loading ? (
        <div className="p-12 rounded-2xl bg-[#FAF7F8] text-center">
          <p className="text-sm text-[#64666D]">No reviews match this rating filter yet.</p>
        </div>
      ) : (
        <div
          className={`grid sm:grid-cols-2 lg:grid-cols-3 gap-6 transition-opacity ${
            loading ? "opacity-60" : "opacity-100"
          }`}
        >
          {reviews.map((rev) => (
            <article
              key={rev.id}
              className="p-6 rounded-2xl bg-white border border-black/8 flex flex-col justify-between gap-5"
            >
              <div>
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-1">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star
                        key={i}
                        className={`w-4 h-4 ${
                          i < rev.rating ? "fill-[#F59E0B] text-[#F59E0B]" : "text-black/15"
                        }`}
                      />
                    ))}
                  </div>
                  <span className="text-xs text-[#64666D] tabular-nums">{rev.createdAt}</span>
                </div>
                <h2 className="text-base font-bold mb-1.5">{rev.title}</h2>
                <p className="text-sm text-[#64666D] leading-relaxed">{rev.comment}</p>
                {rev.productTitle && (
                  <Link
                    href="/shop"
                    className="inline-block text-xs font-semibold text-[#E93D61] mt-3 hover:underline"
                  >
                    Reviewed: {rev.productTitle}
                  </Link>
                )}
              </div>

              <div className="flex items-center justify-between pt-4 border-t border-black/6">
                <div className="flex items-center gap-3">
                  <img
                    src={rev.avatar}
                    alt={rev.authorName}
                    referrerPolicy="no-referrer"
                    className="w-10 h-10 rounded-full object-cover object-top"
                  />
                  <div>
                    <p className="text-sm font-bold">{rev.authorName}</p>
                    <p className="text-xs text-[#64666D]">{rev.authorRole}</p>
                  </div>
                </div>
                <Quote className="w-5 h-5 text-[#E93D61]/40" />
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
