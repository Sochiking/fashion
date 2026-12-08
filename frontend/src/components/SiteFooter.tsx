import React from "react";
import Link from "next/link";
import { PhoneCall, Smartphone, Globe } from "lucide-react";

const FOOTER_COLUMNS = [
  {
    title: "Brands",
    links: [
      { label: "Atelier Merino", href: "/shop?q=Merino" },
      { label: "Normandy Linen", href: "/shop?q=Linen" },
      { label: "Solstice Silk", href: "/shop?q=Silk" },
      { label: "Riviera Resort", href: "/shop?summerEdit=true" },
      { label: "Glamics Studio", href: "/about" },
    ],
  },
  {
    title: "Categories",
    links: [
      { label: "Women's Collection", href: "/shop?category=women" },
      { label: "Men's Collection", href: "/shop?category=men" },
      { label: "Kids' Collection", href: "/shop?category=kids" },
      { label: "Signature Hoodies", href: "/shop?category=hoodies" },
      { label: "Atelier Jewellery", href: "/shop?category=jewellery" },
    ],
  },
  {
    title: "Shop Layouts",
    links: [
      { label: "Left Sidebar Shop", href: "/shop?layout=left-sidebar" },
      { label: "Right Sidebar Shop", href: "/shop?layout=right-sidebar" },
      { label: "Full Width Catalog", href: "/shop?layout=full-width" },
      { label: "Virtual Dressing", href: "/dressing" },
      { label: "Flash Sale Edit", href: "/shop?filter=flash-sale" },
    ],
  },
  {
    title: "Services",
    links: [
      { label: "Shopping Bag", href: "/cart" },
      { label: "Checkout & COD", href: "/checkout" },
      { label: "Our Flagship Stores", href: "/stores" },
      { label: "Private Styling", href: "/stores#appointment" },
      { label: "Customer Reviews", href: "/reviews" },
    ],
  },
  {
    title: "Policies",
    links: [
      { label: "About Glamics", href: "/about" },
      { label: "Journal & Blog", href: "/blog" },
      { label: "Editorial Layout 2", href: "/blog?layout=editorial" },
      { label: "Returns & Exchanges", href: "/faq" },
      { label: "Terms & Conditions", href: "/faq" },
    ],
  },
  {
    title: "Help",
    links: [
      { label: "Contact Concierge", href: "/contact" },
      { label: "Frequently Asked", href: "/faq" },
      { label: "Customer Login", href: "/login" },
      { label: "Create Account", href: "/signup" },
      { label: "Size Guide", href: "/faq" },
    ],
  },
];

export function SiteFooter() {
  return (
    <footer className="bg-[#141416] text-white mt-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-14">
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-8 pb-12 border-b border-white/10">
          {FOOTER_COLUMNS.map((col) => (
            <div key={col.title}>
              <h3 className="text-sm font-semibold text-white mb-4">{col.title}</h3>
              <ul className="space-y-2.5 text-xs text-white/65">
                {col.links.map((link) => (
                  <li key={`${col.title}-${link.label}`}>
                    <Link href={link.href} className="hover:text-[#E93D61] transition-colors">
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="py-8 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-8 border-b border-white/10">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-white/60 mb-3">
              Download Our Apps
            </p>
            <div className="flex flex-wrap gap-3">
              <Link
                href="/stores"
                className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-white/8 border border-white/12 text-xs font-medium hover:bg-white/15 transition-colors"
              >
                <Smartphone className="w-4 h-4 text-[#E93D61]" />
                <span>App Store</span>
              </Link>
              <Link
                href="/stores"
                className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-white/8 border border-white/12 text-xs font-medium hover:bg-white/15 transition-colors"
              >
                <Globe className="w-4 h-4 text-[#E93D61]" />
                <span>Google Play</span>
              </Link>
            </div>
          </div>

          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-white/60 mb-3">
              Need Help? Call Now!
            </p>
            <div className="flex items-center gap-2.5 text-sm font-semibold tabular-nums">
              <PhoneCall className="w-4 h-4 text-[#E93D61]" />
              <span>(500) 8001 8588, (500) 544 6550</span>
            </div>
          </div>

          <Link href="/" className="flex items-center gap-2.5 text-xl font-bold tracking-tight">
            <span className="w-8 h-8 rounded-full bg-[#E93D61] text-white flex items-center justify-center text-sm font-bold">
              G
            </span>
            <span>Glamics</span>
          </Link>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-white/55">
          <p>&copy; {new Date().getFullYear()} Glamics Atelier. All rights reserved.</p>
          <div className="flex items-center gap-6">
            <Link href="/faq" className="hover:text-white transition-colors">
              Privacy Policy
            </Link>
            <Link href="/faq" className="hover:text-white transition-colors">
              Terms of Use
            </Link>
            <Link href="/contact" className="hover:text-white transition-colors">
              Support
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
