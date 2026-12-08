"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowLeft, MessageSquare } from "lucide-react";
import { apiClient } from "@/lib/api-client";
import { useStore } from "@/components/StoreProvider";
import type { BlogPost } from "@/types/api";

interface BlogDetailClientProps {
  initialPost: BlogPost | null;
}

export function BlogDetailClient({ initialPost }: BlogDetailClientProps) {
  const { showToast } = useStore();
  const [post, setPost] = useState<BlogPost | null>(initialPost);
  const [authorName, setAuthorName] = useState("");
  const [commentText, setCommentText] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleCommentSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!post) return;
    setSubmitting(true);
    try {
      const updated = await apiClient.addBlogComment(post.slug, {
        authorName,
        comment: commentText,
      });
      setPost(updated);
      setAuthorName("");
      setCommentText("");
      showToast("Comment posted");
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Could not post comment");
    } finally {
      setSubmitting(false);
    }
  };

  if (!post) {
    return (
      <div className="max-w-3xl mx-auto px-6 py-20 text-center space-y-4">
        <h1 className="text-2xl font-bold">Article not found</h1>
        <Link
          href="/blog"
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#141416] text-white text-xs font-semibold"
        >
          <ArrowLeft className="w-4 h-4" /> Back to Journal
        </Link>
      </div>
    );
  }

  return (
    <article className="max-w-4xl mx-auto px-4 sm:px-6 py-10 space-y-10">
      <div>
        <Link
          href="/blog"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#64666D] hover:text-[#141416] mb-6"
        >
          <ArrowLeft className="w-3.5 h-3.5" /> Back to Journal
        </Link>

        <p className="text-xs font-semibold uppercase tracking-widest text-[#E93D61]">
          {post.category} · {post.publishedAt} · {post.readTime}
        </p>
        <h1 className="text-3xl sm:text-5xl font-bold tracking-tight mt-2 leading-tight [text-wrap:balance]">
          {post.title}
        </h1>
        <p className="text-sm text-[#64666D] mt-3">
          By <strong className="text-[#141416]">{post.author}</strong> — {post.authorRole}
        </p>
      </div>

      <div className="aspect-[16/9] rounded-2xl overflow-hidden bg-[#F6F6F7]">
        <img
          src={post.image}
          alt={post.title}
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover object-top"
        />
      </div>

      <div className="space-y-5 text-base text-[#141416] leading-[1.75]">
        {post.content.map((para, idx) => (
          <p key={idx}>{para}</p>
        ))}
      </div>

      <div className="flex flex-wrap items-center gap-2 pt-4 border-t border-black/8 text-xs text-[#64666D]">
        <span className="font-semibold text-[#141416]">Topics:</span>
        {post.tags.map((tag, i) => (
          <span key={tag}>
            {tag}
            {i < post.tags.length - 1 ? " · " : ""}
          </span>
        ))}
      </div>

      <section className="pt-8 border-t border-black/8 space-y-6">
        <div className="flex items-center gap-2">
          <MessageSquare className="w-5 h-5 text-[#E93D61]" />
          <h2 className="text-xl font-bold">Reader Discussion ({post.comments.length})</h2>
        </div>

        {post.comments.length > 0 && (
          <div className="space-y-3">
            {post.comments.map((c) => (
              <div key={c.id} className="p-4 rounded-xl bg-[#FAF7F8] border border-black/5">
                <div className="flex items-center justify-between text-xs mb-1">
                  <strong className="text-[#141416]">{c.authorName}</strong>
                  <span className="text-[#64666D] tabular-nums">{c.createdAt}</span>
                </div>
                <p className="text-sm text-[#141416]">{c.comment}</p>
              </div>
            ))}
          </div>
        )}

        <form
          onSubmit={handleCommentSubmit}
          className="p-6 rounded-2xl bg-[#FAF7F8] border border-black/6 space-y-4"
        >
          <h3 className="text-base font-bold">Leave a Comment</h3>
          <input
            type="text"
            required
            value={authorName}
            onChange={(e) => setAuthorName(e.target.value)}
            placeholder="Your Name"
            className="w-full px-3.5 py-2.5 rounded-lg border border-black/12 bg-white text-sm"
          />
          <textarea
            required
            rows={3}
            value={commentText}
            onChange={(e) => setCommentText(e.target.value)}
            placeholder="Share your perspective..."
            className="w-full px-3.5 py-2.5 rounded-lg border border-black/12 bg-white text-sm"
          />
          <button
            type="submit"
            disabled={submitting}
            className="px-6 py-2.5 rounded-full bg-[#141416] text-white text-xs font-bold hover:bg-[#E93D61] transition-colors disabled:opacity-60"
          >
            {submitting ? "Posting..." : "Post Comment"}
          </button>
        </form>
      </section>
    </article>
  );
}
