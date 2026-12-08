import React from "react";
import Link from "next/link";
import { ArrowRight, Leaf, Scissors, Globe2, Award } from "lucide-react";

export default function AboutPage() {
  return (
    <div className="bg-white">
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-12 space-y-16">
        {/* Editorial Hero */}
        <div className="grid lg:grid-cols-12 gap-10 items-center bg-[#FAF4F6] rounded-3xl p-8 sm:p-12 border border-black/5">
          <div className="lg:col-span-6 space-y-5">
            <p className="text-xs font-semibold uppercase tracking-widest text-[#E93D61]">
              About Glamics Atelier
            </p>
            <h1 className="text-3xl sm:text-5xl font-bold tracking-tight leading-[1.12] [text-wrap:balance]">
              Tailored Everyday Wardrobes Built to Outlast Seasons
            </h1>
            <p className="text-base text-[#64666D] leading-relaxed">
              Founded across New York and Paris, Glamics crafts trans-seasonal knitwear, Normandy
              flax tailoring, and fine 18k vermeil accents in small, traceable atelier runs.
            </p>
            <div className="flex flex-wrap gap-3 pt-2">
              <Link
                href="/shop"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#E93D61] text-white text-xs font-bold hover:bg-[#D32B4F] transition-colors"
              >
                Explore Collections <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                href="/stores"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-full border border-[#141416] text-xs font-bold hover:bg-black/5 transition-colors"
              >
                Visit Our Stores
              </Link>
            </div>
          </div>

          <div className="lg:col-span-6 grid grid-cols-2 gap-4">
            <div className="aspect-[3/4] rounded-2xl overflow-hidden shadow-md">
              <img
                src="/images/blog-pink-dress.jpg"
                alt="Glamics Resort Collection"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover object-top"
              />
            </div>
            <div className="aspect-[3/4] rounded-2xl overflow-hidden shadow-md mt-8">
              <img
                src="/images/blog-couple-resort.jpg"
                alt="Glamics Tailored Linen"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover object-top"
              />
            </div>
          </div>
        </div>

        {/* 4 Craftsmanship Pillars */}
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {[
            {
              icon: Scissors,
              title: "European Tailoring",
              desc: "Pattern blocks tested across 14 fittings for natural shoulder drape and clean movement.",
            },
            {
              icon: Leaf,
              title: "Certified Natural Fibers",
              desc: "Extra-fine Australian merino, rain-fed Normandy flax linen, and GOTS organic cotton.",
            },
            {
              icon: Globe2,
              title: "4 Global Flagships",
              desc: "Complimentary tailoring and private styling appointments in New York, London, Paris, and Tokyo.",
            },
            {
              icon: Award,
              title: "Small-Batch Precision",
              desc: "Every garment carries an atelier batch SKU with full mill provenance and repair support.",
            },
          ].map((pillar) => {
            const Icon = pillar.icon;
            return (
              <div
                key={pillar.title}
                className="p-6 rounded-2xl bg-[#FAF7F8] border border-black/5 space-y-3"
              >
                <div className="w-10 h-10 rounded-full bg-white flex items-center justify-center shadow-sm">
                  <Icon className="w-5 h-5 text-[#E93D61]" />
                </div>
                <h2 className="text-base font-bold">{pillar.title}</h2>
                <p className="text-sm text-[#64666D] leading-relaxed">{pillar.desc}</p>
              </div>
            );
          })}
        </div>

        {/* Atelier Lookbook Strip */}
        <div className="grid md:grid-cols-3 gap-6">
          <div className="rounded-2xl overflow-hidden aspect-[4/3] bg-[#F6F6F7]">
            <img
              src="/images/editorial-rack-lookbook.jpg"
              alt="Sunlit Atelier Studio"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
          </div>
          <div className="rounded-2xl overflow-hidden aspect-[4/3] bg-[#F6F6F7]">
            <img
              src="/images/hero-fashion-mustard.jpg"
              alt="Merino Knitwear Fitting"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover object-top"
            />
          </div>
          <div className="rounded-2xl overflow-hidden aspect-[4/3] bg-[#F6F6F7]">
            <img
              src="/images/collection-kids-duo.jpg"
              alt="Organic Kids Capsule"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover object-top"
            />
          </div>
        </div>
      </section>
    </div>
  );
}
