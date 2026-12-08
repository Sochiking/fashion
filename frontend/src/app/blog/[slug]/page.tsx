import React from "react";
import { BlogDetailClient } from "@/components/BlogDetailClient";
import { fetchBlogDetailServer } from "@/lib/server-fetch";

export const dynamic = "force-dynamic";

export default async function BlogDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const initialPost = await fetchBlogDetailServer(slug);

  return <BlogDetailClient initialPost={initialPost} />;
}
