"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { LogOut, ArrowRight } from "lucide-react";
import { apiClient } from "@/lib/api-client";
import { useStore } from "@/components/StoreProvider";

export default function LoginPage() {
  const router = useRouter();
  const { user, setAuthSession, logout, showToast } = useStore();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      const res = await apiClient.login({ email, password });
      setAuthSession(res.user, res.accessToken);
      showToast(`Welcome back, ${res.user.fullName}`);
      router.push("/shop");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Invalid credentials");
    } finally {
      setSubmitting(false);
    }
  };

  if (user) {
    return (
      <div className="max-w-md mx-auto px-4 py-16">
        <div className="p-8 rounded-3xl bg-[#FAF7F8] border border-black/8 text-center space-y-4">
          <p className="text-xs font-semibold uppercase tracking-widest text-[#E93D61]">
            Signed In
          </p>
          <h1 className="text-2xl font-bold">{user.fullName}</h1>
          <p className="text-sm text-[#64666D]">{user.email}</p>
          <div className="flex flex-col gap-3 pt-2">
            <Link
              href="/checkout"
              className="py-3 px-5 rounded-full bg-[#E93D61] text-white text-xs font-bold inline-flex items-center justify-center gap-2"
            >
              View Orders &amp; Checkout <ArrowRight className="w-4 h-4" />
            </Link>
            <button
              type="button"
              onClick={logout}
              className="py-3 px-5 rounded-full border border-black/15 text-xs font-bold inline-flex items-center justify-center gap-2 hover:bg-black/5"
            >
              <LogOut className="w-4 h-4" /> Sign Out
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-12">
      <div className="grid md:grid-cols-12 rounded-3xl overflow-hidden border border-black/8 bg-[#FAF7F8] shadow-sm">
        <div className="md:col-span-6 relative min-h-[280px] bg-[#141416]">
          <img
            src="/images/promo-pink-sunglasses.jpg"
            alt="Glamics Member Atelier"
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover object-top"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/65 via-black/15 to-transparent flex items-end p-8 text-white">
            <div>
              <p className="text-xs font-semibold uppercase tracking-widest text-white/85">
                Glamics Atelier
              </p>
              <p className="text-xl font-bold mt-1">Private Capsule Access &amp; Saved Looks</p>
            </div>
          </div>
        </div>

        <div className="md:col-span-6 p-8 sm:p-10 space-y-6 flex flex-col justify-center">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-[#E93D61]">
              Member Access
            </p>
            <h1 className="text-2xl font-bold mt-1">Sign In to Glamics</h1>
            <p className="text-sm text-[#64666D] mt-1">
              Access your saved bag, wishlist, and atelier orders.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold mb-1">Email Address</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="elena@example.com"
                className="w-full px-3.5 py-2.5 rounded-lg border border-black/12 bg-white text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Password</label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full px-3.5 py-2.5 rounded-lg border border-black/12 bg-white text-sm"
              />
            </div>

            {error && <p className="text-xs font-semibold text-[#E93D61]">{error}</p>}

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3 rounded-full bg-[#E93D61] text-white text-sm font-bold hover:bg-[#D32B4F] transition-colors disabled:opacity-60"
            >
              {submitting ? "Signing In..." : "Log In"}
            </button>
          </form>

          <p className="text-center text-xs text-[#64666D]">
            New to Glamics?{" "}
            <Link href="/signup" className="font-bold text-[#141416] hover:text-[#E93D61] underline">
              Create an Account
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
