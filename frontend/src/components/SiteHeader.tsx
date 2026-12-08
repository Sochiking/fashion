"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Search, User, Heart, ShoppingBag, Menu, X, ChevronDown } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useStore } from "@/components/StoreProvider";

const MEGA_MENU_COLUMNS = [
  {
    title: "INNER PAGES",
    links: [
      { label: "About Us", href: "/about" },
      { label: "Blogs", href: "/blog" },
      { label: "Blogs Layout 2", href: "/blog?layout=editorial" },
      { label: "Blog Details", href: "/blog/capsule-wardrobe-trans-seasonal-knitwear" },
      { label: "FAQ", href: "/faq" },
      { label: "Contact", href: "/contact" },
      { label: "Cart", href: "/cart" },
      { label: "Our Store", href: "/stores" },
      { label: "Reviews", href: "/reviews" },
      { label: "Log In", href: "/login" },
      { label: "Sign Up", href: "/signup" },
    ],
  },
  {
    title: "SHOP PAGES",
    links: [
      { label: "Shop Left Sidebar", href: "/shop?layout=left-sidebar" },
      { label: "Shop Right Sidebar", href: "/shop?layout=right-sidebar" },
      { label: "Shop Sideshelf", href: "/shop?layout=sideshelf" },
      { label: "Shop Full Width", href: "/shop?layout=full-width" },
      { label: "Shop Details", href: "/shop/merino-cable-mustard-knit" },
      { label: "Dressing", href: "/dressing" },
      { label: "Cart", href: "/cart" },
      { label: "Checkout", href: "/checkout" },
    ],
  },
  {
    title: "MEN'S",
    links: [
      { label: "Clothing", href: "/shop?category=men" },
      { label: "Footwear", href: "/shop?category=shoes" },
      { label: "Accessories", href: "/shop?category=accessories" },
      { label: "Activewear", href: "/shop?category=hoodies" },
      { label: "Tailoring", href: "/shop?category=men&sort=rating" },
    ],
  },
  {
    title: "WOMEN'S",
    links: [
      { label: "Clothing", href: "/shop?category=women" },
      { label: "Footwear", href: "/shop?category=shoes" },
      { label: "Bags & Accessories", href: "/shop?category=bags" },
      { label: "Activewear", href: "/shop?category=hoodies" },
      { label: "Summer Edit", href: "/shop?summerEdit=true" },
    ],
  },
  {
    title: "CHILDREN'S",
    links: [
      { label: "Clothing", href: "/shop?category=kids" },
      { label: "Knitwear Sets", href: "/shop?category=kids" },
      { label: "Accessories", href: "/shop?category=accessories" },
      { label: "Everyday Essentials", href: "/shop?category=kids" },
    ],
  },
  {
    title: "JEWELLERY",
    links: [
      { label: "All Jewellery", href: "/shop?category=jewellery" },
      { label: "Earrings", href: "/shop?category=jewellery" },
      { label: "Chains & Pendants", href: "/shop?category=jewellery" },
      { label: "Virtual Dressing", href: "/dressing" },
    ],
  },
];

const MARQUEE_ITEMS = [
  "LIMITED TIME OFFER · Get 25% Discount on your first order with code GLAMICS25",
  "LIMITED TIME OFFER · Complimentary Express Shipping on orders over $150",
  "LIMITED TIME OFFER · 30% Off Signature Hoodies & Summer Knitwear",
  "LIMITED TIME OFFER · Bundle 2+ Pieces in Virtual Dressing for 15% Off",
];

export function SiteHeader() {
  const router = useRouter();
  const { cart, user, openCartDrawer } = useStore();
  const [promoVisible, setPromoVisible] = useState(true);
  const [megaOpen, setMegaOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const q = searchQuery.trim();
    setSearchOpen(false);
    router.push(q ? `/shop?q=${encodeURIComponent(q)}` : "/shop");
  };

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-black/8">
      {/* Continuous Animated Marquee Bar matching the video */}
      {promoVisible && (
        <div className="bg-[#141416] text-white h-9 flex items-center relative overflow-hidden text-xs">
          <div className="animate-marquee flex items-center whitespace-nowrap pr-10">
            {[...MARQUEE_ITEMS, ...MARQUEE_ITEMS].map((msg, idx) => (
              <span key={idx} className="inline-flex items-center gap-3 mx-6">
                <span className="bg-[#E93D61] text-white text-[10px] font-bold tracking-wider uppercase px-2 py-0.5 rounded">
                  Limited Time Offer
                </span>
                <span className="text-white/90 font-medium">
                  {msg.replace("LIMITED TIME OFFER · ", "")}
                </span>
              </span>
            ))}
          </div>
          <button
            type="button"
            onClick={() => setPromoVisible(false)}
            aria-label="Dismiss announcement"
            className="absolute right-2 z-10 p-1.5 bg-[#141416]/90 rounded-full text-white/70 hover:text-white"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Clean 3-Zone Main Navigation */}
      <div
        className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-8 relative"
        onMouseLeave={() => setMegaOpen(false)}
      >
        {/* Zone 1: Brand Mark */}
        <Link
          href="/"
          className="flex items-center gap-2 text-xl font-bold tracking-tight text-[#141416] whitespace-nowrap shrink-0 group"
        >
          <span
            aria-hidden="true"
            className="w-7 h-7 rounded-full bg-[#E93D61] text-white flex items-center justify-center text-sm font-bold group-hover:rotate-12 transition-transform duration-200"
          >
            G
          </span>
          <span>Glamics</span>
        </Link>

        {/* Zone 2: Primary Navigation Links */}
        <nav className="hidden lg:flex items-center gap-7 text-sm font-medium text-[#141416]">
          <Link href="/" className="hover:text-[#E93D61] transition-colors whitespace-nowrap shrink-0">
            Home
          </Link>
          <Link
            href="/shop"
            className="hover:text-[#E93D61] transition-colors whitespace-nowrap shrink-0"
          >
            Shop
          </Link>
          <Link
            href="/shop?category=women"
            className="hover:text-[#E93D61] transition-colors whitespace-nowrap shrink-0"
          >
            Women
          </Link>
          <Link
            href="/shop?category=men"
            className="hover:text-[#E93D61] transition-colors whitespace-nowrap shrink-0"
          >
            Men&apos;s
          </Link>
          <Link
            href="/dressing"
            className="hover:text-[#E93D61] transition-colors whitespace-nowrap shrink-0"
          >
            Dressing
          </Link>
          <Link
            href="/blog"
            className="hover:text-[#E93D61] transition-colors whitespace-nowrap shrink-0"
          >
            Blog
          </Link>
          <button
            type="button"
            onMouseEnter={() => setMegaOpen(true)}
            onClick={() => setMegaOpen((prev) => !prev)}
            className="inline-flex items-center gap-1 hover:text-[#E93D61] transition-colors whitespace-nowrap shrink-0"
          >
            <span>Pages</span>
            <ChevronDown
              className={`w-3.5 h-3.5 transition-transform duration-200 ${
                megaOpen ? "rotate-180 text-[#E93D61]" : ""
              }`}
            />
          </button>
        </nav>

        {/* Zone 3: Interactive Store Controls */}
        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          <button
            type="button"
            onClick={() => setSearchOpen((v) => !v)}
            aria-label="Search catalog"
            className="p-2 rounded-full hover:bg-black/5 transition-colors"
          >
            <Search className="w-5 h-5" />
          </button>

          <Link
            href="/shop?tab=top-rating"
            aria-label="Saved wishlist"
            className="relative p-2 rounded-full hover:bg-black/5 transition-colors hidden sm:inline-flex"
          >
            <Heart className="w-5 h-5" />
            {cart.wishlistIds.length > 0 && (
              <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] px-1 rounded-full bg-[#141416] text-white text-[10px] font-bold flex items-center justify-center tabular-nums">
                {cart.wishlistIds.length}
              </span>
            )}
          </Link>

          <Link
            href={user ? "/checkout" : "/login"}
            aria-label={user ? `Account (${user.fullName})` : "Log in"}
            className="p-2 rounded-full hover:bg-black/5 transition-colors hidden sm:inline-flex items-center gap-1.5"
          >
            <User className="w-5 h-5" />
            {user && (
              <span className="text-xs font-semibold max-w-[80px] truncate">
                {user.fullName.split(" ")[0]}
              </span>
            )}
          </Link>

          <button
            type="button"
            onClick={openCartDrawer}
            aria-label="Open shopping bag"
            className="relative inline-flex items-center gap-2 px-3.5 py-2 rounded-full bg-[#E93D61] text-white text-xs font-semibold hover:bg-[#D32B4F] active:scale-95 transition-all whitespace-nowrap shrink-0"
          >
            <ShoppingBag className="w-4 h-4" />
            <span className="tabular-nums">Bag ({cart.itemCount})</span>
          </button>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((v) => !v)}
            aria-label="Toggle mobile menu"
            className="lg:hidden p-2 rounded-full hover:bg-black/5"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>

        {/* Full-Width Animated Desktop Mega Menu */}
        <AnimatePresence>
          {megaOpen && (
            <motion.div
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
              className="hidden lg:block fixed left-0 right-0 top-[calc(var(--header-offset,100px))] z-50"
              style={{ top: promoVisible ? "100px" : "64px" }}
            >
              <div className="bg-white border-y border-black/10 shadow-2xl">
                <div className="max-w-7xl mx-auto px-6 py-8 grid grid-cols-6 gap-6">
                  {MEGA_MENU_COLUMNS.map((col) => (
                    <div key={col.title}>
                      <h3 className="text-xs font-bold tracking-wider text-[#141416] uppercase mb-3">
                        {col.title}
                      </h3>
                      <ul className="space-y-2">
                        {col.links.map((link) => (
                          <li key={`${col.title}-${link.label}`}>
                            <Link
                              href={link.href}
                              onClick={() => setMegaOpen(false)}
                              className="text-sm text-[#64666D] hover:text-[#E93D61] hover:translate-x-0.5 inline-block transition-all"
                            >
                              {link.label}
                            </Link>
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Expandable Search Bar */}
      <AnimatePresence>
        {searchOpen && (
          <motion.div
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.16 }}
            className="border-t border-black/8 bg-[#FAF7F8]"
          >
            <form
              onSubmit={handleSearchSubmit}
              className="max-w-3xl mx-auto px-4 py-3 flex items-center gap-3"
            >
              <Search className="w-4 h-4 text-[#64666D] shrink-0" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search knitwear, linen overshirts, blazers, hoodies, jewellery..."
                autoFocus
                className="flex-1 bg-transparent text-sm focus:outline-none"
              />
              <button
                type="submit"
                className="px-4 py-1.5 bg-[#141416] text-white text-xs font-semibold rounded-full hover:bg-[#E93D61] transition-colors"
              >
                Search
              </button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Mobile Navigation Drawer */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.16 }}
            className="lg:hidden border-t border-black/8 bg-white max-h-[80vh] overflow-y-auto px-5 py-5 space-y-5"
          >
            <div className="grid grid-cols-2 gap-3 text-sm font-semibold">
              <Link href="/shop" onClick={() => setMobileMenuOpen(false)} className="py-2">
                Shop Catalog
              </Link>
              <Link href="/dressing" onClick={() => setMobileMenuOpen(false)} className="py-2">
                Virtual Dressing
              </Link>
              <Link href="/blog" onClick={() => setMobileMenuOpen(false)} className="py-2">
                Journal &amp; Blog
              </Link>
              <Link href="/stores" onClick={() => setMobileMenuOpen(false)} className="py-2">
                Our Stores
              </Link>
              <Link href="/about" onClick={() => setMobileMenuOpen(false)} className="py-2">
                About Us
              </Link>
              <Link href="/faq" onClick={() => setMobileMenuOpen(false)} className="py-2">
                FAQ &amp; Help
              </Link>
              <Link href="/reviews" onClick={() => setMobileMenuOpen(false)} className="py-2">
                Reviews
              </Link>
              <Link href="/contact" onClick={() => setMobileMenuOpen(false)} className="py-2">
                Contact
              </Link>
              <Link href="/login" onClick={() => setMobileMenuOpen(false)} className="py-2 text-[#E93D61]">
                Log In
              </Link>
              <Link href="/signup" onClick={() => setMobileMenuOpen(false)} className="py-2 text-[#E93D61]">
                Sign Up
              </Link>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
