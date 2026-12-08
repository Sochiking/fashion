"use client";

import React, { useEffect, useRef, useState } from "react";
import { MapPin, Phone, Clock, Mail, CalendarCheck2 } from "lucide-react";
import { apiClient } from "@/lib/api-client";
import { useStore } from "@/components/StoreProvider";
import type { StoreAppointmentResponse, StoreLocation } from "@/types/api";

interface StoresClientProps {
  initialStores: StoreLocation[];
}

export function StoresClient({ initialStores }: StoresClientProps) {
  const { showToast } = useStore();
  const [stores, setStores] = useState<StoreLocation[]>(initialStores);
  const [city, setCity] = useState("all");
  const [selectedStoreId, setSelectedStoreId] = useState(
    initialStores[0]?.id ?? "store-soho"
  );
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [preferredDate, setPreferredDate] = useState("2026-12-18");
  const [service, setService] = useState("Private Styling");
  const [submitting, setSubmitting] = useState(false);
  const [bookingResult, setBookingResult] = useState<StoreAppointmentResponse | null>(null);
  const isFirstRender = useRef(true);

  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }
    apiClient.listStores(city).then((res) => setStores(res));
  }, [city]);

  const handleBook = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await apiClient.bookAppointment({
        storeId: selectedStoreId,
        fullName,
        email,
        preferredDate,
        service,
      });
      setBookingResult(res);
      setFullName("");
      setEmail("");
      showToast("Appointment confirmed");
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Could not schedule appointment");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 space-y-14">
      <div className="rounded-2xl bg-[#FAF7F8] p-8 sm:p-10 border border-black/5 flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-[#E93D61]">
            Our Stores
          </p>
          <h1 className="text-3xl sm:text-4xl font-bold tracking-tight mt-1">
            Global Flagships &amp; Ateliers
          </h1>
          <p className="text-sm text-[#64666D] mt-2">
            Experience our knitwear and tailoring in person with private styling and alterations.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          {["all", "New York", "London", "Paris", "Tokyo"].map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => setCity(c)}
              className={`px-4 py-2 rounded-full text-xs font-semibold transition-colors ${
                city === c
                  ? "bg-[#141416] text-white"
                  : "bg-white border border-black/10 hover:border-black"
              }`}
            >
              {c === "all" ? "All Cities" : c}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {stores.map((store) => (
          <article
            key={store.id}
            className="rounded-2xl border border-black/8 overflow-hidden bg-white grid sm:grid-cols-12"
          >
            <div className="sm:col-span-5 aspect-[4/3] sm:aspect-auto bg-[#F6F6F7]">
              <img
                src={store.image}
                alt={store.name}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover object-top"
              />
            </div>
            <div className="sm:col-span-7 p-6 space-y-3 flex flex-col justify-between">
              <div className="space-y-2.5">
                <p className="text-xs font-semibold text-[#E93D61] uppercase tracking-wider">
                  {store.city}, {store.country}
                </p>
                <h2 className="text-lg font-bold">{store.name}</h2>
                <div className="space-y-1.5 text-xs text-[#64666D]">
                  <p className="flex items-start gap-2">
                    <MapPin className="w-4 h-4 text-[#E93D61] shrink-0" />
                    <span>{store.address}</span>
                  </p>
                  <p className="flex items-center gap-2">
                    <Clock className="w-4 h-4 text-[#E93D61] shrink-0" />
                    <span>{store.hours}</span>
                  </p>
                  <p className="flex items-center gap-2">
                    <Phone className="w-4 h-4 text-[#E93D61] shrink-0" />
                    <span className="tabular-nums">{store.phone}</span>
                  </p>
                  <p className="flex items-center gap-2">
                    <Mail className="w-4 h-4 text-[#E93D61] shrink-0" />
                    <span>{store.email}</span>
                  </p>
                </div>
              </div>

              <div className="pt-3 border-t border-black/6 flex items-center justify-between gap-2">
                <p className="text-[11px] text-[#64666D] truncate">
                  {store.services.join(" · ")}
                </p>
                <a
                  href="#appointment"
                  onClick={() => setSelectedStoreId(store.id)}
                  className="text-xs font-bold text-[#E93D61] hover:underline shrink-0"
                >
                  Book Visit
                </a>
              </div>
            </div>
          </article>
        ))}
      </div>

      <section
        id="appointment"
        className="rounded-3xl bg-[#FAF7F8] border border-black/6 p-8 sm:p-10 grid lg:grid-cols-12 gap-8 items-center"
      >
        <div className="lg:col-span-5 space-y-3">
          <div className="w-11 h-11 rounded-full bg-white flex items-center justify-center shadow-sm">
            <CalendarCheck2 className="w-5 h-5 text-[#E93D61]" />
          </div>
          <h2 className="text-2xl font-bold">Book a Private Atelier Appointment</h2>
          <p className="text-sm text-[#64666D] leading-relaxed">
            Reserve a complimentary 45-minute session for capsule wardrobe styling, alterations, or
            Click &amp; Collect fitting at any flagship boutique.
          </p>
          {bookingResult && (
            <div className="p-4 rounded-xl bg-white border border-[#E93D61]/30 text-sm">
              <p className="font-bold text-[#E93D61]">
                Booking #{bookingResult.appointmentId} Confirmed
              </p>
              <p className="text-[#141416] mt-1">{bookingResult.message}</p>
            </div>
          )}
        </div>

        <form onSubmit={handleBook} className="lg:col-span-7 grid sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold mb-1">Store Location</label>
            <select
              value={selectedStoreId}
              onChange={(e) => setSelectedStoreId(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-lg border border-black/12 bg-white text-sm"
            >
              {initialStores.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name} ({s.city})
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Service</label>
            <select
              value={service}
              onChange={(e) => setService(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-lg border border-black/12 bg-white text-sm"
            >
              <option value="Private Styling">Private Styling</option>
              <option value="Tailoring & Hemming">Tailoring &amp; Hemming</option>
              <option value="Click & Collect">Click &amp; Collect</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Your Name</label>
            <input
              type="text"
              required
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="Wade Warren"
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
              placeholder="wade@example.com"
              className="w-full px-3.5 py-2.5 rounded-lg border border-black/12 bg-white text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Preferred Date</label>
            <input
              type="date"
              required
              value={preferredDate}
              onChange={(e) => setPreferredDate(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-lg border border-black/12 bg-white text-sm"
            />
          </div>
          <div className="flex items-end">
            <button
              type="submit"
              disabled={submitting}
              className="w-full py-2.5 px-6 rounded-full bg-[#E93D61] text-white text-xs font-bold hover:bg-[#D32B4F] transition-colors disabled:opacity-60"
            >
              {submitting ? "Booking..." : "Confirm Appointment"}
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}
