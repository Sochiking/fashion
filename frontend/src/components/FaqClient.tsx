"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ChevronDown, Search, ArrowRight } from "lucide-react";
import { apiClient } from "@/lib/api-client";
import type { FaqItem } from "@/types/api";

const FAQ_CATEGORIES = [
  "all",
  "Orders & Shipping",
  "Returns & Exchanges",
  "Sizing & Care",
  "Payments & Promos",
] as const;

interface FaqClientProps {
  initialFaqs: FaqItem[];
}

export function FaqClient({ initialFaqs }: FaqClientProps) {
  const [faqs, setFaqs] = useState<FaqItem[]>(initialFaqs);
  const [category, setCategory] = useState<string>("all");
  const [query, setQuery] = useState("");
  const [openId, setOpenId] = useState<string | null>(initialFaqs[0]?.id ?? "faq-1");
  const [loading, setLoading] = useState(false);
  const isFirstRender = useRef(true);

  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }
    setLoading(true);
    apiClient
      .listFaqs(category)
      .then((res) => setFaqs(res))
      .finally(() => setLoading(false));
  }, [category]);

  const filteredFaqs = query.trim()
    ? faqs.filter(
        (f) =>
          f.question.toLowerCase().includes(query.toLowerCase()) ||
          f.answer.toLowerCase().includes(query.toLowerCase())
      )
    : faqs;

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-12 space-y-10">
      <div className="text-center space-y-3">
        <p className="text-xs font-semibold uppercase tracking-widest text-[#E93D61]">
          Client Services
        </p>
        <h1 className="text-3xl sm:text-4xl font-bold tracking-tight">
          Frequently Asked Questions
        </h1>
        <p className="text-sm text-[#64666D] max-w-lg mx-auto">
          Everything you need to know about shipping thresholds, European sizing, garment care, and
          promo codes.
        </p>

        <div className="relative max-w-md mx-auto pt-3">
          <Search className="w-4 h-4 text-[#64666D] absolute left-4 top-[calc(50%+6px)] -translate-y-1/2" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search questions..."
            className="w-full pl-11 pr-4 py-3 rounded-full border border-black/12 bg-[#FAF7F8] text-sm focus:outline-none focus:border-[#E93D61]"
          />
        </div>
      </div>

      <div className="flex flex-wrap justify-center gap-2">
        {FAQ_CATEGORIES.map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setCategory(cat)}
            className={`px-4 py-2 rounded-full text-xs font-semibold transition-colors ${
              category === cat
                ? "bg-[#141416] text-white"
                : "bg-[#FAF7F8] text-[#141416] hover:bg-black/8"
            }`}
          >
            {cat === "all" ? "All Topics" : cat}
          </button>
        ))}
      </div>

      <div className={`space-y-3 transition-opacity ${loading ? "opacity-60" : "opacity-100"}`}>
        {filteredFaqs.map((item) => {
          const isOpen = openId === item.id;
          return (
            <div
              key={item.id}
              className="rounded-2xl border border-black/8 bg-white overflow-hidden"
            >
              <button
                type="button"
                onClick={() => setOpenId(isOpen ? null : item.id)}
                className="w-full px-6 py-5 flex items-center justify-between gap-4 text-left"
              >
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-[#E93D61]">
                    {item.category}
                  </p>
                  <p className="text-base font-bold mt-0.5">{item.question}</p>
                </div>
                <ChevronDown
                  className={`w-5 h-5 shrink-0 transition-transform ${
                    isOpen ? "rotate-180 text-[#E93D61]" : ""
                  }`}
                />
              </button>
              {isOpen && (
                <div className="px-6 pb-5 text-sm text-[#64666D] leading-relaxed border-t border-black/5 pt-4">
                  {item.answer}
                </div>
              )}
            </div>
          );
        })}
      </div>

      <div className="rounded-2xl bg-[#FAF4F6] p-8 flex flex-col sm:flex-row items-center justify-between gap-4 border border-black/5">
        <div>
          <h2 className="text-lg font-bold">Still need styling or order assistance?</h2>
          <p className="text-sm text-[#64666D]">
            Our concierge team replies within 4 business hours.
          </p>
        </div>
        <Link
          href="/contact"
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#E93D61] text-white text-xs font-bold hover:bg-[#D32B4F] transition-colors whitespace-nowrap"
        >
          Contact Concierge <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </div>
    </div>
  );
}
