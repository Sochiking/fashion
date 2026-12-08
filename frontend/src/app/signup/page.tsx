"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { apiClient } from "@/lib/api-client";
import { useStore } from "@/components/StoreProvider";

export default function SignUpPage() {
  const router = useRouter();
  const { setAuthSession, showToast } = useStore();
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      const res = await apiClient.register({ fullName, email, password });
      setAuthSession(res.user, res.accessToken);
      showToast("Account created! Welcome to Glamics Atelier");
      router.push("/shop");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not create account");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-12">
      <div className="grid md:grid-cols-12 rounded-3xl overflow-hidden border border-black/8 bg-[#FAF7F8] shadow-sm">
        <div className="md:col-span-6 relative min-h-[280px] bg-[#141416]">
          <img
            src="/images/hero-summer-hats.jpg"
            alt="Join Glamics Atelier"
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover object-top"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/65 via-black/15 to-transparent flex items-end p-8 text-white">
            <div>
              <p className="text-xs font-semibold uppercase tracking-widest text-white/85">
                Welcome Privilege
              </p>
              <p className="text-xl font-bold mt-1">Enjoy 25% Off Your First Atelier Order</p>
            </div>
          </div>
        </div>

        <div className="md:col-span-6 p-8 sm:p-10 space-y-6 flex flex-col justify-center">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-[#E93D61]">
              Join Glamics Atelier
            </p>
            <h1 className="text-2xl font-bold mt-1">Create Your Account</h1>
            <p className="text-sm text-[#64666D] mt-1">
              Enjoy 25% off your first order and priority capsule access.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold mb-1">Full Name</label>
              <input
                type="text"
                required
                minLength={2}
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Elena Vance"
                className="w-full px-3.5 py-2.5 rounded-lg border border-black/12 bg-white text-sm"
              />
            </div>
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
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="At least 6 characters"
                className="w-full px-3.5 py-2.5 rounded-lg border border-black/12 bg-white text-sm"
              />
            </div>

            {error && <p className="text-xs font-semibold text-[#E93D61]">{error}</p>}

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3 rounded-full bg-[#E93D61] text-white text-sm font-bold hover:bg-[#D32B4F] transition-colors disabled:opacity-60"
            >
              {submitting ? "Creating Account..." : "Sign Up"}
            </button>
          </form>

          <p className="text-center text-xs text-[#64666D]">
            Already have an account?{" "}
            <Link href="/login" className="font-bold text-[#141416] hover:text-[#E93D61] underline">
              Log In
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
