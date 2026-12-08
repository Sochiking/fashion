"use client";

import React, { useState } from "react";
import { Mail, Phone, MapPin, CheckCircle2 } from "lucide-react";
import { apiClient } from "@/lib/api-client";
import { useStore } from "@/components/StoreProvider";
import type { ContactResponse } from "@/types/api";

export default function ContactPage() {
  const { showToast } = useStore();
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [response, setResponse] = useState<ContactResponse | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await apiClient.submitContact({ fullName, email, subject, message });
      setResponse(res);
      setFullName("");
      setEmail("");
      setSubject("");
      setMessage("");
      showToast("Inquiry submitted to concierge");
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Could not send message");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-12">
      <div className="grid lg:grid-cols-12 gap-10 items-start">
        <div className="lg:col-span-5 space-y-6">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-[#E93D61]">
              Contact Concierge
            </p>
            <h1 className="text-3xl sm:text-4xl font-bold tracking-tight mt-1">
              We&apos;re Here to Help
            </h1>
            <p className="text-sm text-[#64666D] mt-3 leading-relaxed">
              Questions about sizing, private tailoring, wholesale partnerships, or an active
              order? Reach our atelier client team directly.
            </p>
          </div>

          <div className="rounded-2xl overflow-hidden aspect-[16/10] bg-[#F6F6F7]">
            <img
              src="/images/editorial-rack-lookbook.jpg"
              alt="Glamics Client Concierge Studio"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
          </div>

          <div className="space-y-3 text-sm">
            <div className="p-4 rounded-2xl bg-[#FAF7F8] border border-black/5 flex items-start gap-3">
              <MapPin className="w-5 h-5 text-[#E93D61] shrink-0 mt-0.5" />
              <div>
                <p className="font-bold">SoHo Flagship Studio</p>
                <p className="text-[#64666D]">142 Mercer Street, New York, NY 10012</p>
              </div>
            </div>
            <div className="p-4 rounded-2xl bg-[#FAF7F8] border border-black/5 flex items-start gap-3">
              <Phone className="w-5 h-5 text-[#E93D61] shrink-0 mt-0.5" />
              <div>
                <p className="font-bold">Client Services Hotline</p>
                <p className="text-[#64666D] tabular-nums">(500) 8001 8588 · (500) 544 6550</p>
              </div>
            </div>
            <div className="p-4 rounded-2xl bg-[#FAF7F8] border border-black/5 flex items-start gap-3">
              <Mail className="w-5 h-5 text-[#E93D61] shrink-0 mt-0.5" />
              <div>
                <p className="font-bold">Atelier Email</p>
                <p className="text-[#64666D]">concierge@glamics.atelier</p>
              </div>
            </div>
          </div>
        </div>

        <div className="lg:col-span-7">
          {response ? (
            <div className="p-8 sm:p-10 rounded-3xl bg-[#FAF7F8] border border-black/8 space-y-4">
              <CheckCircle2 className="w-10 h-10 text-[#E93D61]" />
              <p className="text-xs font-bold uppercase tracking-wider text-[#E93D61]">
                Ticket #{response.ticketId}
              </p>
              <h2 className="text-2xl font-bold">Inquiry Received</h2>
              <p className="text-sm text-[#64666D] leading-relaxed">{response.message}</p>
              <button
                type="button"
                onClick={() => setResponse(null)}
                className="px-5 py-2.5 rounded-full bg-[#141416] text-white text-xs font-bold"
              >
                Send Another Inquiry
              </button>
            </div>
          ) : (
            <form
              onSubmit={handleSubmit}
              className="p-7 sm:p-9 rounded-3xl bg-[#FAF7F8] border border-black/6 space-y-4"
            >
              <h2 className="text-xl font-bold">Send a Message</h2>
              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold mb-1">Full Name</label>
                  <input
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Esther Howard"
                    className="w-full px-3.5 py-2.5 rounded-lg border border-black/12 bg-white text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">Email</label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="esther@example.com"
                    className="w-full px-3.5 py-2.5 rounded-lg border border-black/12 bg-white text-sm"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Subject</label>
                <input
                  type="text"
                  required
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  placeholder="Sizing inquiry for Merino Cable Knit"
                  className="w-full px-3.5 py-2.5 rounded-lg border border-black/12 bg-white text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Message</label>
                <textarea
                  required
                  minLength={10}
                  rows={5}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="How can our atelier team assist you?"
                  className="w-full px-3.5 py-2.5 rounded-lg border border-black/12 bg-white text-sm"
                />
              </div>
              <button
                type="submit"
                disabled={submitting}
                className="w-full py-3.5 rounded-full bg-[#E93D61] text-white text-sm font-bold hover:bg-[#D32B4F] transition-colors disabled:opacity-60"
              >
                {submitting ? "Sending..." : "Submit Concierge Request"}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
