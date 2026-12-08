"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { ArrowRight, LayoutGrid, Rows3 } from "lucide-react";
import { apiClient } from "@/lib/api-client";
import type { BlogPost } from "@/types/api";

interface BlogListClientProps {
  initialPosts: BlogPost[];
  initialLayout: "grid" | "editorial";
}

export function BlogListClient({ initialPosts, initialLayout }: BlogListClientProps) {
  const searchParams = useSearchParams();

  const [layout, setLayout] = useState<"grid" | "editorial">(initialLayout);
  const [category, setCategory] = useState<string>("all");
  const [posts, setPosts] = useState<BlogPost[]>(initialPosts);
  const [loading, setLoading] = useState(false);
  const isFirstRender = useRef(true);

  useEffect(() => {
    setLayout(searchParams.get("layout") === "editorial" ? "editorial" : initialLayout);
  }, [searchParams, initialLayout]);

  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }
    setLoading(true);
    apiClient
      .listBlogs(category)
      .then((res) => setPosts(res))
      .finally(() => setLoading(false));
  }, [category]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 space-y-10">
      <div className="rounded-2xl bg-[#FAF7F8] p-8 sm:p-10 border border-black/5 flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-[#E93D61]">
            Glamics Journal
          </p>
          <h1 className="text-3xl sm:text-4xl font-bold tracking-tight mt-1">
            Editorial Stories &amp; Style Guides
          </h1>
          <p className="text-sm text-[#64666D] mt-2">
            Seasonal capsule guides, fabric provenance, and atelier lookbooks.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setLayout("grid")}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-semibold border ${
              layout === "grid"
                ? "bg-[#141416] text-white border-[#141416]"
                : "bg-white border-black/12"
            }`}
          >
            <LayoutGrid className="w-3.5 h-3.5" /> Grid Layout
          </button>
          <button
            type="button"
            onClick={() => setLayout("editorial")}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-semibold border ${
              layout === "editorial"
                ? "bg-[#141416] text-white border-[#141416]"
                : "bg-white border-black/12"
            }`}
          >
            <Rows3 className="w-3.5 h-3.5" /> Layout 2 (Editorial)
          </button>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        {["all", "Style Guide", "Craftsmanship", "Lookbook"].map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setCategory(cat)}
            className={`px-4 py-2 rounded-full text-xs font-semibold transition-colors ${
              category === cat
                ? "bg-[#E93D61] text-white"
                : "bg-[#FAF7F8] text-[#141416] hover:bg-black/8"
            }`}
          >
            {cat === "all" ? "All Stories" : cat}
          </button>
        ))}
      </div>

      {layout === "grid" ? (
        <div
          className={`grid grid-cols-1 md:grid-cols-3 gap-6 transition-opacity ${
            loading ? "opacity-60" : "opacity-100"
          }`}
        >
          {posts.map((post) => (
            <article
              key={post.id}
              className="group rounded-2xl border border-black/8 overflow-hidden bg-white hover:shadow-lg transition-shadow flex flex-col"
            >
              <Link href={`/blog/${post.slug}`} className="relative aspect-[16/10] overflow-hidden">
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
                    {post.author} · {post.category} · {post.readTime}
                  </p>
                  <Link
                    href={`/blog/${post.slug}`}
                    className="block text-lg font-bold mt-2 group-hover:text-[#E93D61] transition-colors"
                  >
                    {post.title}
                  </Link>
                  <p className="text-sm text-[#64666D] mt-2">{post.excerpt}</p>
                </div>
                <Link
                  href={`/blog/${post.slug}`}
                  className="inline-flex items-center gap-1.5 text-xs font-bold hover:text-[#E93D61]"
                >
                  READ MORE <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </article>
          ))}
        </div>
      ) : (
        <div className={`space-y-6 transition-opacity ${loading ? "opacity-60" : "opacity-100"}`}>
          {posts.map((post) => (
            <article
              key={post.id}
              className="group grid md:grid-cols-12 gap-6 rounded-2xl border border-black/8 overflow-hidden bg-white hover:shadow-md transition-shadow"
            >
              <Link
                href={`/blog/${post.slug}`}
                className="md:col-span-5 aspect-[16/10] md:aspect-auto overflow-hidden bg-[#F6F6F7]"
              >
                <img
                  src={post.image}
                  alt={post.title}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover object-top group-hover:scale-105 transition-transform duration-300"
                />
              </Link>
              <div className="md:col-span-7 p-6 sm:p-8 flex flex-col justify-between space-y-4">
                <div>
                  <p className="text-xs font-semibold text-[#E93D61] uppercase tracking-wider">
                    {post.category} · {post.publishedAt} · {post.readTime}
                  </p>
                  <Link
                    href={`/blog/${post.slug}`}
                    className="block text-2xl font-bold mt-2 group-hover:text-[#E93D61] transition-colors"
                  >
                    {post.title}
                  </Link>
                  <p className="text-sm text-[#64666D] mt-3 leading-relaxed">{post.excerpt}</p>
                </div>
                <div className="flex items-center justify-between pt-4 border-t border-black/6">
                  <span className="text-xs text-[#64666D]">
                    By <strong className="text-[#141416]">{post.author}</strong> ({post.authorRole})
                  </span>
                  <Link
                    href={`/blog/${post.slug}`}
                    className="inline-flex items-center gap-1.5 text-xs font-bold text-[#141416] hover:text-[#E93D61]"
                  >
                    READ ARTICLE <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
