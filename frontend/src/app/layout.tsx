import type { Metadata } from "next";
import { Playfair_Display, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";
import { StoreProvider } from "@/components/StoreProvider";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-jakarta",
  display: "swap",
});

const playfair = Playfair_Display({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  variable: "--font-playfair",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Glamics — Editorial Fashion & Lifestyle Store",
  description:
    "Casual and stylish collections for all seasons. Shop women's, men's, kids', knitwear, hoodies, footwear, and atelier jewellery.",
  openGraph: {
    title: "Glamics — Editorial Fashion & Lifestyle Store",
    description:
      "Casual and stylish collections for all seasons. Shop women's, men's, kids', knitwear, hoodies, footwear, and atelier jewellery.",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${jakarta.variable} ${playfair.variable}`}>
      <body className="min-h-screen flex flex-col bg-white text-[#141416] selection:bg-[#E93D61]/15 selection:text-[#E93D61]">
        <StoreProvider>
          <SiteHeader />
          <main className="flex-1">{children}</main>
          <SiteFooter />
        </StoreProvider>
      </body>
    </html>
  );
}
