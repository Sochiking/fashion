"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Play,
  Star,
  Quote,
  X,
  Check,
  Send,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { ProductCard } from "@/components/ProductCard";
import { apiClient } from "@/lib/api-client";
import type { HomeBootstrapResponse, ProductTabFilter } from "@/types/api";

interface HomeClientProps {
  initialData: HomeBootstrapResponse;
}

const TAB_OPTIONS: Array<{ key: ProductTabFilter; label: string }> = [
  { key: "all", label: "All Products" },
  { key: "best-selling", label: "Best Selling" },
  { key: "on-selling", label: "On Selling" },
  { key: "top-rating", label: "Top Rating" },
];

export function HomeClient({ initialData }: HomeClientProps) {
  const [slideIdx, setSlideIdx] = useState(0);
  const [controlsHovered, setControlsHovered] = useState(false);
  const [activeTab, setActiveTab] = useState<ProductTabFilter>("all");
  const [hoodieFilter, setHoodieFilter] = useState<"men" | "women" | "kids" | "all">("all");
  const [lookbookOpen, setLookbookOpen] = useState(false);

  // Newsletter state
  const [newsletterEmail, setNewsletterEmail] = useState("");
  const [newsletterStatus, setNewsletterStatus] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);
  const [newsletterLoading, setNewsletterLoading] = useState(false);

  // Live Flash Sale countdown
  const [countdown, setCountdown] = useState({ days: 15, hours: 23, minutes: 44, seconds: 50 });

  const totalSlides = initialData.heroSlides.length;

  useEffect(() => {
    if (controlsHovered || totalSlides <= 1) return;
    const timer = setInterval(() => {
      setSlideIdx((i) => (i + 1) % totalSlides);
    }, 4500);
    return () => clearInterval(timer);
  }, [controlsHovered, totalSlides, slideIdx]);

  useEffect(() => {
    const targetMs = new Date(initialData.flashSaleEndsAt).getTime();
    const tick = () => {
      const diff = Math.max(0, targetMs - Date.now());
      const days = Math.floor(diff / 86400000);
      const hours = Math.floor((diff % 86400000) / 3600000);
      const minutes = Math.floor((diff % 3600000) / 60000);
      const seconds = Math.floor((diff % 60000) / 1000);
      setCountdown({ days, hours, minutes, seconds });
    };
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [initialData.flashSaleEndsAt]);

  const activeTabProducts = initialData.topSellingByTab[activeTab] ?? initialData.topSellingByTab.all;

  const goPrevSlide = () => setSlideIdx((i) => (i - 1 + totalSlides) % totalSlides);
  const goNextSlide = () => setSlideIdx((i) => (i + 1) % totalSlides);

  const handleNewsletterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newsletterEmail.trim()) return;
    setNewsletterLoading(true);
    setNewsletterStatus(null);
    try {
      const res = await apiClient.subscribeNewsletter(newsletterEmail.trim());
      setNewsletterStatus({ type: "success", message: res.message });
      setNewsletterEmail("");
    } catch (err) {
      setNewsletterStatus({
        type: "error",
        message: err instanceof Error ? err.message : "Unable to subscribe right now.",
      });
    } finally {
      setNewsletterLoading(false);
    }
  };

  return (
    <div className="bg-white">
      {/* 1. Split Hero Banner with Smooth Horizontal Sliding Track */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 pt-6 pb-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
          <div className="lg:col-span-8 relative rounded-2xl bg-[#FAF4F6] overflow-hidden min-h-[430px] sm:min-h-[470px]">
            <motion.div
              animate={{ x: `-${slideIdx * 100}%` }}
              transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
              className="flex h-full w-full"
            >
              {initialData.heroSlides.map((slide) => (
                <div
                  key={slide.id}
                  className="w-full shrink-0 flex flex-col sm:flex-row items-center justify-between gap-6 p-8 sm:p-12 pb-16 sm:pb-14 min-h-[430px] sm:min-h-[470px]"
                >
                  <div className="relative z-10 max-w-md space-y-4">
                    <p className="text-sm font-medium text-[#E93D61]">{slide.kicker}</p>
                    <h1 className="text-3xl sm:text-5xl font-bold tracking-tight text-[#141416] leading-[1.12] [text-wrap:balance]">
                      {slide.headline}
                    </h1>
                    <p className="text-base text-[#64666D]">
                      Starting From{" "}
                      <span className="text-xl font-bold text-[#E93D61] tabular-nums">
                        {slide.startingPrice}
                      </span>
                    </p>
                    <div className="pt-2 flex flex-wrap items-center gap-3">
                      <Link
                        href={slide.href}
                        className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#141416] text-white text-xs font-semibold tracking-wider hover:bg-[#E93D61] transition-colors whitespace-nowrap"
                      >
                        <span>{slide.ctaLabel}</span>
                        <ArrowRight className="w-4 h-4" />
                      </Link>
                      <Link
                        href="/dressing"
                        className="inline-flex items-center gap-2 px-5 py-3 rounded-full border border-black/15 text-xs font-semibold hover:border-[#141416] transition-colors whitespace-nowrap"
                      >
                        Virtual Dressing
                      </Link>
                    </div>
                  </div>

                  <div className="relative z-10 w-60 h-72 sm:w-72 sm:h-88 rounded-2xl overflow-hidden shadow-xl shrink-0">
                    <img
                      src={slide.image}
                      alt={slide.headline}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover object-top"
                    />
                  </div>
                </div>
              ))}
            </motion.div>

            {/* Carousel Controls + Slide Dots */}
            <div
              onMouseEnter={() => setControlsHovered(true)}
              onMouseLeave={() => setControlsHovered(false)}
              className="absolute bottom-5 left-8 z-30 flex items-center gap-2"
            >
              {initialData.heroSlides.map((s, idx) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => setSlideIdx(idx)}
                  aria-label={`Go to slide ${idx + 1}`}
                  className={`h-2.5 rounded-full transition-all duration-300 cursor-pointer ${
                    idx === slideIdx ? "w-7 bg-[#E93D61]" : "w-2.5 bg-black/25 hover:bg-black/45"
                  }`}
                />
              ))}
            </div>

            <div
              onMouseEnter={() => setControlsHovered(true)}
              onMouseLeave={() => setControlsHovered(false)}
              className="absolute bottom-5 right-5 z-30 flex items-center gap-2"
            >
              <button
                type="button"
                onClick={goPrevSlide}
                aria-label="Previous hero slide"
                className="w-10 h-10 rounded-full bg-white shadow-md flex items-center justify-center hover:bg-[#141416] hover:text-white active:scale-90 transition-all cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={goNextSlide}
                aria-label="Next hero slide"
                className="w-10 h-10 rounded-full bg-white shadow-md flex items-center justify-center hover:bg-[#141416] hover:text-white active:scale-90 transition-all cursor-pointer"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Right Tall Editorial Card synced with Hero Slide */}
          <Link
            href="/shop?summerEdit=true"
            className="lg:col-span-4 group relative rounded-2xl overflow-hidden bg-[#F6F6F7] min-h-[340px] lg:min-h-[470px]"
          >
            <motion.div
              animate={{ x: `-${slideIdx * 100}%` }}
              transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
              className="flex h-full w-full"
            >
              {initialData.heroSlides.map((slide) => (
                <div key={`sec-${slide.id}`} className="w-full h-full shrink-0 relative min-h-[340px] lg:min-h-[470px]">
                  <img
                    src={slide.secondaryImage}
                    alt={`${slide.kicker} editorial`}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover object-top group-hover:scale-105 transition-transform duration-500"
                  />
                </div>
              ))}
            </motion.div>
            <div className="absolute inset-0 bg-gradient-to-t from-black/65 via-black/15 to-transparent pointer-events-none" />
            <div className="absolute bottom-6 left-6 right-6 text-white z-10">
              <p className="text-xs font-semibold uppercase tracking-wider text-white/85">
                Summer Capsule
              </p>
              <p className="text-xl font-bold mt-1">Resort Hats &amp; Linen</p>
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold mt-2 underline underline-offset-4">
                Explore Edit <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
              </span>
            </div>
          </Link>
        </div>
      </section>

      {/* 2. Quick Category Row (2x4 Grid with Coral Hover Fill matching video 00:02) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 pb-12">
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {initialData.quickCategories.map((cat) => (
            <Link
              key={cat.id}
              href={`/shop?category=${encodeURIComponent(cat.slug)}`}
              className="group flex items-center justify-between gap-3 p-3.5 rounded-2xl bg-[#FAF7F8] border border-black/5 hover:bg-[#F26A63] hover:border-[#F26A63] hover:shadow-lg transition-all duration-200"
            >
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-12 h-12 rounded-full overflow-hidden bg-white shrink-0 border border-black/8 group-hover:scale-105 transition-transform duration-200">
                  <img
                    src={cat.image}
                    alt={cat.label}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover object-top"
                  />
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-[#141416] group-hover:text-white truncate transition-colors">
                    {cat.label}
                  </p>
                  <p className="text-xs text-[#64666D] group-hover:text-white/85 tabular-nums transition-colors">
                    {cat.itemCount} items
                  </p>
                </div>
              </div>
              <span className="w-8 h-8 rounded-full bg-white border border-black/8 flex items-center justify-center shrink-0 text-[#141416] group-hover:bg-white group-hover:text-[#F26A63] group-hover:translate-x-0.5 transition-all">
                <ArrowRight className="w-3.5 h-3.5" />
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* 3. Summer Collection — Shopping Every Day */}
      <section className="bg-[#FAF7F8] py-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
            <div>
              <p className="text-xs font-semibold uppercase tracking-widest text-[#E93D61]">
                Summer Collection
              </p>
              <h2 className="text-2xl sm:text-3xl font-bold tracking-tight mt-1">
                Shopping Every Day
              </h2>
            </div>
            <Link
              href="/shop?summerEdit=true"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full border border-[#141416] text-xs font-semibold hover:bg-[#141416] hover:text-white transition-colors self-start sm:self-auto whitespace-nowrap"
            >
              <span>MORE COLLECTION</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
            {/* Coral Pink Spotlight Card */}
            <motion.div
              whileHover={{ y: -4 }}
              transition={{ duration: 0.2 }}
              className="lg:col-span-3 rounded-2xl bg-[#E93D61] text-white overflow-hidden flex flex-col justify-between shadow-md"
            >
              <div className="aspect-[4/4.2] overflow-hidden">
                <img
                  src="/images/promo-pink-sunglasses.jpg"
                  alt="Trending Now Only This Weekend"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover object-top hover:scale-105 transition-transform duration-500"
                />
              </div>
              <div className="p-6 text-center space-y-4">
                <h3 className="text-xl font-bold leading-snug [text-wrap:balance]">
                  Trending Now Only This Weekend!
                </h3>
                <Link
                  href="/shop?filter=flash-sale"
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-white text-[#141416] text-xs font-bold hover:bg-[#141416] hover:text-white transition-colors"
                >
                  <span>SHOP NOW</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </motion.div>

            {/* 6-Card Product Grid */}
            <div className="lg:col-span-9 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {initialData.summerCollection.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 4. Full-Width Gradient Hoodie Discount Banner */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-12">
        <div className="relative rounded-2xl overflow-hidden bg-gradient-to-r from-[#E93D61] via-[#ED5A56] to-[#E5A93B] text-white p-8 sm:p-10 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          <div className="lg:col-span-6 space-y-4">
            <p className="text-xs font-semibold uppercase tracking-widest text-white/85">
              Trending Products
            </p>
            <h2 className="text-2xl sm:text-4xl font-bold tracking-tight [text-wrap:balance]">
              Get 30% Discount On All Hoodies!
            </h2>
            <div className="flex flex-wrap items-center gap-2 pt-1">
              {(["all", "men", "women", "kids"] as const).map((target) => (
                <button
                  key={target}
                  type="button"
                  onClick={() => setHoodieFilter(target)}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-semibold capitalize transition-colors ${
                    hoodieFilter === target
                      ? "bg-white text-[#141416]"
                      : "bg-white/20 text-white hover:bg-white/30"
                  }`}
                >
                  {target === "all" ? "All Lines" : target}
                </button>
              ))}
            </div>
          </div>

          <div className="lg:col-span-3 flex justify-center">
            <motion.div
              whileHover={{ scale: 1.04 }}
              transition={{ duration: 0.25 }}
              className="w-52 h-48 rounded-2xl overflow-hidden shadow-xl border-2 border-white/30"
            >
              <img
                src="/images/promo-white-hoodie.jpg"
                alt="Cozy White Fleece Hoodie"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover object-top"
              />
            </motion.div>
          </div>

          <div className="lg:col-span-3 flex lg:justify-end">
            <Link
              href={
                hoodieFilter === "all"
                  ? "/shop?category=hoodies"
                  : `/shop?category=hoodies&q=${hoodieFilter}`
              }
              className="inline-flex items-center gap-2 px-6 py-3.5 rounded-full bg-white text-[#141416] text-xs font-bold tracking-wider hover:bg-[#141416] hover:text-white transition-colors whitespace-nowrap"
            >
              <span>CHECK DISCOUNT</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* 5. Most Selling Items — Top Selling Categories This Week with Sliding Tab Pill */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 pb-14">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-[#E93D61]">
              Most Selling Items
            </p>
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight mt-1">
              Top Selling Categories This Week
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-1 p-1 bg-[#FAF7F8] rounded-full border border-black/6">
            {TAB_OPTIONS.map((tab) => {
              const isActive = activeTab === tab.key;
              return (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => setActiveTab(tab.key)}
                  className={`relative px-4 py-2 rounded-full text-xs font-semibold transition-colors whitespace-nowrap ${
                    isActive ? "text-white" : "text-[#64666D] hover:text-[#141416]"
                  }`}
                >
                  {isActive && (
                    <motion.span
                      layoutId="active-top-selling-pill"
                      transition={{ type: "spring", stiffness: 380, damping: 32 }}
                      className="absolute inset-0 bg-[#141416] rounded-full"
                    />
                  )}
                  <span className="relative z-10">{tab.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.22 }}
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4"
          >
            {activeTabProducts.slice(0, 12).map((product) => (
              <ProductCard key={`${activeTab}-${product.id}`} product={product} variant="compact" />
            ))}
          </motion.div>
        </AnimatePresence>
      </section>

      {/* 6. Editorial Video Lookbook Banner with Play Ripple */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 pb-12">
        <div className="relative rounded-2xl overflow-hidden h-[320px] sm:h-[400px] bg-[#141416] group">
          <img
            src="/images/editorial-rack-lookbook.jpg"
            alt="Sunlit Atelier Lookbook Film"
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover opacity-90 group-hover:scale-[1.02] transition-transform duration-700"
          />
          <div className="absolute inset-0 bg-black/30 flex flex-col items-center justify-center text-center text-white p-6">
            <div className="relative mb-5">
              <span
                aria-hidden="true"
                className="absolute inset-0 rounded-full bg-white/40 animate-play-ripple"
              />
              <button
                type="button"
                onClick={() => setLookbookOpen(true)}
                aria-label="Play lookbook reel"
                className="relative w-16 h-16 rounded-full bg-white text-[#E93D61] flex items-center justify-center shadow-2xl hover:scale-105 transition-transform"
              >
                <Play className="w-6 h-6 fill-[#E93D61] ml-0.5" />
              </button>
            </div>
            <p className="text-xs font-semibold uppercase tracking-widest text-white/85">
              Atelier Lookbook Film
            </p>
            <h3 className="text-2xl sm:text-3xl font-bold mt-1">
              Inside the Spring / Summer Studio
            </h3>
          </div>
        </div>
      </section>

      {/* 7. 3-Column Collection Promo Cards */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 pb-14">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {initialData.collectionHighlights.map((col) => {
            const toneClass =
              col.accentTone === "rose"
                ? "bg-[#E93D61] text-white"
                : col.accentTone === "amber"
                ? "bg-[#E5A93B] text-[#141416]"
                : "bg-[#3B82F6] text-white";
            return (
              <motion.div
                key={col.id}
                whileHover={{ y: -4 }}
                transition={{ duration: 0.2 }}
                className={`group rounded-2xl p-6 flex items-center justify-between gap-4 overflow-hidden shadow-sm hover:shadow-xl transition-shadow ${toneClass}`}
              >
                <div className="space-y-2.5 min-w-0">
                  <p className="text-[11px] font-bold uppercase tracking-widest opacity-85">
                    {col.eyebrow}
                  </p>
                  <h3 className="text-lg font-bold leading-snug">{col.title}</h3>
                  <p className="text-xs opacity-90">{col.subtitle}</p>
                  <Link
                    href={col.href}
                    className="inline-flex items-center gap-1.5 text-xs font-bold underline underline-offset-4 pt-1"
                  >
                    <span>{col.ctaLabel}</span>
                    <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                  </Link>
                </div>
                <div className="w-28 h-36 rounded-xl overflow-hidden shrink-0 shadow-md">
                  <img
                    src={col.image}
                    alt={col.title}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover object-top group-hover:scale-105 transition-transform duration-300"
                  />
                </div>
              </motion.div>
            );
          })}
        </div>
      </section>

      {/* 8. Trending Flash Sale */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 pb-16">
        <div className="rounded-2xl bg-[#E93D61] text-white p-6 sm:p-8 pb-24">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div>
              <p className="text-xs font-semibold uppercase tracking-widest text-white/85">
                New Collection
              </p>
              <h2 className="text-2xl sm:text-3xl font-bold mt-1">Trending Flash Sale</h2>
            </div>

            <div className="flex items-center gap-3 sm:gap-4 tabular-nums">
              {[
                { label: "Days", val: countdown.days },
                { label: "Hours", val: countdown.hours },
                { label: "Min", val: countdown.minutes },
                { label: "Sec", val: countdown.seconds },
              ].map((unit) => (
                <div
                  key={unit.label}
                  className="bg-white/15 backdrop-blur-sm rounded-xl px-3.5 py-2 text-center min-w-[60px]"
                >
                  <p className="text-lg sm:text-xl font-bold leading-none">
                    {String(unit.val).padStart(2, "0")}
                  </p>
                  <p className="text-[10px] uppercase tracking-wider opacity-85 mt-1">
                    {unit.label}
                  </p>
                </div>
              ))}
            </div>

            <Link
              href="/shop?filter=flash-sale"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-white text-[#141416] text-xs font-bold hover:bg-[#141416] hover:text-white transition-colors self-start lg:self-auto whitespace-nowrap"
            >
              <span>VIEW ALL COLLECTION</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>

        <div className="-mt-16 px-2 sm:px-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {initialData.flashSaleProducts.map((product) => (
            <ProductCard key={`flash-${product.id}`} product={product} />
          ))}
        </div>
      </section>

      {/* 9. Customer Reviews */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 pb-16">
        <div className="text-center max-w-xl mx-auto mb-10">
          <p className="text-xs font-semibold uppercase tracking-widest text-[#E93D61]">
            Customer Reviews
          </p>
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight mt-1">Product Reviews</h2>
          <p className="text-sm text-[#64666D] mt-2">
            Verified feedback from our global community across New York, London, Paris, and Tokyo.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {initialData.featuredReviews.map((rev) => (
            <motion.article
              key={rev.id}
              whileHover={{ y: -3 }}
              transition={{ duration: 0.18 }}
              className="p-6 rounded-2xl bg-[#FAF7F8] border border-black/5 flex flex-col justify-between gap-5 hover:shadow-md transition-shadow"
            >
              <div>
                <div className="flex items-center gap-1 mb-3">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star
                      key={i}
                      className={`w-4 h-4 ${
                        i < rev.rating ? "fill-[#F59E0B] text-[#F59E0B]" : "text-black/15"
                      }`}
                    />
                  ))}
                </div>
                <p className="text-sm text-[#141416] leading-relaxed">{rev.comment}</p>
              </div>
              <div className="flex items-center justify-between gap-2 pt-3 border-t border-black/6">
                <div className="flex items-center gap-3 min-w-0">
                  <img
                    src={rev.avatar}
                    alt={rev.authorName}
                    referrerPolicy="no-referrer"
                    className="w-10 h-10 rounded-full object-cover object-top shrink-0"
                  />
                  <div className="min-w-0">
                    <p className="text-sm font-bold truncate">{rev.authorName}</p>
                    <p className="text-xs text-[#64666D] truncate">{rev.authorRole}</p>
                  </div>
                </div>
                <Quote className="w-5 h-5 text-[#E93D61]/50 shrink-0" />
              </div>
            </motion.article>
          ))}
        </div>
      </section>

      {/* 10. Newsletter Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 pb-16">
        <div className="rounded-3xl bg-[#E93D61] text-white px-6 py-12 sm:p-14 text-center relative overflow-hidden">
          <p className="text-xs font-semibold uppercase tracking-widest text-white/85">
            Get Newsletter
          </p>
          <h2 className="text-2xl sm:text-3xl font-bold mt-1">Sign Up to Newsletter</h2>
          <p className="text-sm text-white/85 mt-2 max-w-md mx-auto">
            Join for private capsule previews and receive an instant 25% welcome privilege.
          </p>

          <form
            onSubmit={handleNewsletterSubmit}
            className="mt-7 max-w-xl mx-auto bg-white rounded-full p-1.5 flex items-center gap-2 shadow-xl"
          >
            <input
              type="email"
              required
              value={newsletterEmail}
              onChange={(e) => setNewsletterEmail(e.target.value)}
              placeholder="Enter Your Email"
              className="flex-1 px-4 py-2.5 text-sm text-[#141416] bg-transparent focus:outline-none"
            />
            <button
              type="submit"
              disabled={newsletterLoading}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#E93D61] text-white text-xs font-bold hover:bg-[#141416] active:scale-95 transition-all whitespace-nowrap disabled:opacity-60"
            >
              <span>{newsletterLoading ? "SENDING..." : "SUBSCRIBE NOW"}</span>
              <Send className="w-3.5 h-3.5" />
            </button>
          </form>

          {newsletterStatus && (
            <p
              className={`mt-4 inline-flex items-center gap-2 text-xs font-semibold px-4 py-2 rounded-full ${
                newsletterStatus.type === "success"
                  ? "bg-white text-[#141416]"
                  : "bg-black/25 text-white"
              }`}
            >
              {newsletterStatus.type === "success" && <Check className="w-3.5 h-3.5 text-[#E93D61]" />}
              <span>{newsletterStatus.message}</span>
            </p>
          )}
        </div>
      </section>

      {/* 11. Latest News & Blog */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 pb-16">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-[#E93D61]">
              News &amp; Blog
            </p>
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight mt-1">
              Latest News &amp; Blog
            </h2>
          </div>
          <Link
            href="/blog"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full border border-[#141416] text-xs font-semibold hover:bg-[#141416] hover:text-white transition-colors self-start sm:self-auto whitespace-nowrap"
          >
            <span>VIEW ALL BLOG</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {initialData.latestBlogs.map((post) => (
            <motion.article
              key={post.id}
              whileHover={{ y: -4 }}
              transition={{ duration: 0.2 }}
              className="group rounded-2xl border border-black/8 overflow-hidden bg-white hover:shadow-lg transition-shadow flex flex-col"
            >
              <Link href={`/blog/${post.slug}`} className="relative aspect-[16/10] bg-[#F6F6F7] overflow-hidden">
                <img
                  src={post.image}
                  alt={post.title}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover object-top group-hover:scale-105 transition-transform duration-300"
                />
                <div className="absolute top-3 left-3 bg-[#E93D61] text-white rounded-lg px-2.5 py-1 text-center leading-tight">
                  <p className="text-sm font-bold tabular-nums">{post.publishedDay}</p>
                  <p className="text-[10px] uppercase">{post.publishedMonth}</p>
                </div>
              </Link>
              <div className="p-6 flex-1 flex flex-col justify-between space-y-4">
                <div>
                  <p className="text-xs text-[#64666D]">
                    By {post.author} · {post.category} · {post.readTime}
                  </p>
                  <Link
                    href={`/blog/${post.slug}`}
                    className="block text-lg font-bold mt-2 leading-snug group-hover:text-[#E93D61] transition-colors"
                  >
                    {post.title}
                  </Link>
                  <p className="text-sm text-[#64666D] mt-2 line-clamp-2">{post.excerpt}</p>
                </div>
                <Link
                  href={`/blog/${post.slug}`}
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-[#141416] hover:text-[#E93D61]"
                >
                  <span>READ MORE</span>
                  <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                </Link>
              </div>
            </motion.article>
          ))}
        </div>
      </section>

      {/* 12. 6-Photo Style Gallery Strip (6 distinct looks matching video 00:22) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="grid grid-cols-3 sm:grid-cols-6 gap-3">
          {[
            { src: "/images/blog-pink-dress.jpg", href: "/shop/solstice-silk-midi-dress", alt: "Coral Maxi Look" },
            { src: "/images/product-black-knit.jpg", href: "/shop/blush-tailored-atelier-blazer", alt: "Black Knit Look" },
            { src: "/images/hero-fashion-mustard.jpg", href: "/shop/merino-cable-mustard-knit", alt: "Merino Knit Look" },
            { src: "/images/product-white-sweatshirt.jpg", href: "/shop/atelier-sand-linen-overshirt", alt: "Crisp Menswear Look" },
            { src: "/images/collection-kids-duo.jpg", href: "/shop/kids-organic-knit-cardigan-set", alt: "Kids Pastel Edit" },
            { src: "/images/blog-couple-resort.jpg", href: "/dressing", alt: "Virtual Dressing Room" },
          ].map((tile, idx) => (
            <Link
              key={idx}
              href={tile.href}
              className="group aspect-square rounded-xl overflow-hidden bg-[#F6F6F7] relative"
            >
              <img
                src={tile.src}
                alt={tile.alt}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover object-top group-hover:scale-108 transition-transform duration-300"
              />
              <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-colors" />
            </Link>
          ))}
        </div>
      </section>

      {/* Lookbook Modal */}
      <AnimatePresence>
        {lookbookOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/65 backdrop-blur-sm"
              onClick={() => setLookbookOpen(false)}
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 12 }}
              transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
              className="relative z-10 w-full max-w-3xl bg-[#141416] text-white rounded-2xl overflow-hidden shadow-2xl"
            >
              <div className="flex items-center justify-between px-6 py-4 border-b border-white/10">
                <div>
                  <p className="text-xs text-[#E93D61] font-semibold uppercase tracking-wider">
                    Atelier Capsule Film
                  </p>
                  <h3 className="text-base font-bold">Spring / Summer Curated Looks</h3>
                </div>
                <button
                  type="button"
                  onClick={() => setLookbookOpen(false)}
                  aria-label="Close lookbook modal"
                  className="p-2 rounded-full hover:bg-white/10"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              <div className="p-6 grid md:grid-cols-2 gap-6 items-center">
                <div className="rounded-xl overflow-hidden aspect-[4/3] bg-black">
                  <img
                    src="/images/editorial-rack-lookbook.jpg"
                    alt="Atelier Lookbook Preview"
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="space-y-4">
                  <h4 className="text-xl font-bold">Shop the Sunlit Atelier Edit</h4>
                  <p className="text-sm text-white/75 leading-relaxed">
                    Every garment in our Spring / Summer showcase is tailored in small batches from
                    Normandy flax linen, Australian merino wool, and mulberry silk.
                  </p>
                  <div className="flex flex-wrap gap-3 pt-2">
                    <Link
                      href="/dressing"
                      onClick={() => setLookbookOpen(false)}
                      className="px-5 py-2.5 rounded-full bg-[#E93D61] text-white text-xs font-bold hover:bg-[#D32B4F] transition-colors"
                    >
                      Open Virtual Dressing
                    </Link>
                    <Link
                      href="/shop?summerEdit=true"
                      onClick={() => setLookbookOpen(false)}
                      className="px-5 py-2.5 rounded-full border border-white/25 text-xs font-bold hover:bg-white hover:text-[#141416] transition-colors"
                    >
                      Shop All Looks
                    </Link>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
