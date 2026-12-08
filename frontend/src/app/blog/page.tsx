import React, { Suspense } from "react";
import { BlogListClient } from "@/components/BlogListClient";
import { fetchBlogsServer } from "@/lib/server-fetch";

export const dynamic = "force-dynamic";

export default async function BlogPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const sp = await searchParams;
  const layoutParam = Array.isArray(sp.layout) ? sp.layout[0] : sp.layout;
  const initialLayout = layoutParam === "editorial" ? "editorial" : "grid";
  const initialPosts = await fetchBlogsServer();

  return (
    <Suspense fallback={null}>
      <BlogListClient initialPosts={initialPosts} initialLayout={initialLayout} />
    </Suspense>
  );
}
