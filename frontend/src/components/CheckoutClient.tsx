"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { CheckCircle2, CreditCard, Banknote, Truck, ArrowRight } from "lucide-react";
import { apiClient } from "@/lib/api-client";
import { useStore } from "@/components/StoreProvider";
import { ProductCard } from "@/components/ProductCard";
import type { OrderConfirmation, Product } from "@/types/api";

interface CheckoutClientProps {
  recommendedProducts: Product[];
}

export function CheckoutClient({ recommendedProducts }: CheckoutClientProps) {
  const { cart, user, refreshCart, showToast } = useStore();

  const [fullName, setFullName] = useState(user?.fullName ?? "");
  const [email, setEmail] = useState(user?.email ?? "");
  const [phone, setPhone] = useState("");
  const [addressLine1, setAddressLine1] = useState("");
  const [city, setCity] = useState("");
  const [state, setState] = useState("");
  const [postalCode, setPostalCode] = useState("");
  const [country, setCountry] = useState("United States");

  const [deliveryMethod, setDeliveryMethod] = useState<"standard" | "express" | "cod">("standard");
  const [paymentMethod, setPaymentMethod] = useState<"card" | "cod">("card");
  const [cardLast4, setCardLast4] = useState("4242");
  const [orderNotes, setOrderNotes] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [confirmation, setConfirmation] = useState<OrderConfirmation | null>(null);
  const [pastOrders, setPastOrders] = useState<OrderConfirmation[]>([]);

  useEffect(() => {
    if (user) {
      setFullName((prev) => prev || user.fullName);
      setEmail((prev) => prev || user.email);
    }
  }, [user]);

  useEffect(() => {
    apiClient
      .listOrders()
      .then((orders) => setPastOrders(orders))
      .catch(() => {});
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      const order = await apiClient.checkout({
        shippingAddress: {
          fullName,
          email,
          phone,
          addressLine1,
          city,
          state,
          postalCode,
          country,
        },
        deliveryMethod,
        paymentMethod: deliveryMethod === "cod" ? "cod" : paymentMethod,
        cardLast4: paymentMethod === "card" ? cardLast4.slice(-4) : undefined,
        orderNotes: orderNotes || undefined,
      });
      setConfirmation(order);
      setPastOrders((prev) => [order, ...prev]);
      await refreshCart();
      showToast(`Order ${order.orderNumber} confirmed`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to process checkout");
    } finally {
      setSubmitting(false);
    }
  };

  if (confirmation) {
    return (
      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-12">
        <div className="rounded-3xl bg-[#FAF7F8] border border-black/8 p-8 sm:p-10 space-y-6">
          <div className="flex items-center gap-3">
            <CheckCircle2 className="w-10 h-10 text-[#E93D61] shrink-0" />
            <div>
              <p className="text-xs font-semibold uppercase tracking-widest text-[#E93D61]">
                {confirmation.status}
              </p>
              <h1 className="text-2xl sm:text-3xl font-bold mt-0.5">
                Order #{confirmation.orderNumber} Confirmed
              </h1>
            </div>
          </div>

          <div className="grid sm:grid-cols-2 gap-4 text-sm bg-white p-5 rounded-2xl border border-black/6">
            <div>
              <p className="text-xs font-semibold text-[#64666D] uppercase">Shipping To</p>
              <p className="font-semibold mt-1">{confirmation.shippingAddress.fullName}</p>
              <p className="text-[#64666D]">{confirmation.shippingAddress.addressLine1}</p>
              <p className="text-[#64666D]">
                {confirmation.shippingAddress.city}, {confirmation.shippingAddress.state}{" "}
                {confirmation.shippingAddress.postalCode}
              </p>
            </div>
            <div>
              <p className="text-xs font-semibold text-[#64666D] uppercase">Delivery &amp; Payment</p>
              <p className="font-semibold mt-1 capitalize">
                {confirmation.deliveryMethod} Delivery
              </p>
              <p className="text-[#64666D]">Estimated Arrival: {confirmation.estimatedDelivery}</p>
              <p className="text-[#64666D] uppercase text-xs mt-1">
                Payment: {confirmation.paymentMethod}
              </p>
            </div>
          </div>

          <div className="space-y-3">
            <h2 className="text-sm font-bold uppercase tracking-wider">Items Ordered</h2>
            {confirmation.items.map((item, idx) => (
              <div
                key={idx}
                className="flex items-center justify-between gap-4 bg-white p-3.5 rounded-xl border border-black/6"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <img
                    src={item.image}
                    alt={item.title}
                    referrerPolicy="no-referrer"
                    className="w-12 h-14 rounded-lg object-cover shrink-0"
                  />
                  <div className="min-w-0">
                    <p className="text-sm font-semibold truncate">{item.title}</p>
                    <p className="text-xs text-[#64666D]">
                      Qty {item.quantity} · Size {item.size} · {item.color}
                    </p>
                  </div>
                </div>
                <span className="text-sm font-bold tabular-nums">${item.lineTotal.toFixed(2)}</span>
              </div>
            ))}
          </div>

          <div className="pt-4 border-t border-black/10 space-y-1.5 text-sm">
            <div className="flex justify-between text-[#64666D]">
              <span>Subtotal</span>
              <span className="tabular-nums">${confirmation.subtotal.toFixed(2)}</span>
            </div>
            {confirmation.discountAmount > 0 && (
              <div className="flex justify-between text-[#E93D61]">
                <span>Promo Savings</span>
                <span className="tabular-nums">-${confirmation.discountAmount.toFixed(2)}</span>
              </div>
            )}
            <div className="flex justify-between text-[#64666D]">
              <span>Shipping</span>
              <span className="tabular-nums">${confirmation.shippingFee.toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-[#64666D]">
              <span>Tax</span>
              <span className="tabular-nums">${confirmation.taxAmount.toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-lg font-bold pt-2 border-t border-black/10">
              <span>Total Paid</span>
              <span className="tabular-nums">${confirmation.total.toFixed(2)}</span>
            </div>
          </div>

          <div className="flex flex-wrap gap-3 pt-2">
            <Link
              href="/shop"
              className="px-6 py-3 rounded-full bg-[#E93D61] text-white text-xs font-bold hover:bg-[#D32B4F] transition-colors"
            >
              Continue Shopping
            </Link>
            <Link
              href="/"
              className="px-6 py-3 rounded-full border border-[#141416] text-xs font-bold"
            >
              Return Home
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 space-y-12">
      <div>
        <p className="text-xs font-semibold uppercase tracking-widest text-[#E93D61]">
          Secure Checkout
        </p>
        <h1 className="text-3xl font-bold tracking-tight mt-1">Shipping &amp; Payment</h1>
      </div>

      {cart.items.length === 0 ? (
        <div className="space-y-12">
          <div className="p-12 rounded-2xl bg-[#FAF7F8] text-center space-y-4 border border-black/5">
            <p className="text-lg font-bold">Add pieces to your bag before checking out</p>
            <Link
              href="/shop"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#E93D61] text-white text-xs font-bold"
            >
              Browse Catalog <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <section className="space-y-5">
            <h2 className="text-xl font-bold">Quick-Add Bestsellers</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {recommendedProducts.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          </section>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-7 space-y-8">
            <div className="p-6 sm:p-8 rounded-2xl bg-[#FAF7F8] border border-black/6 space-y-4">
              <h2 className="text-lg font-bold">1. Delivery Details</h2>
              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold mb-1">Full Name</label>
                  <input
                    type="text"
                    required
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
                  <label className="block text-xs font-semibold mb-1">Phone Number</label>
                  <input
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+1 (555) 234-5678"
                    className="w-full px-3.5 py-2.5 rounded-lg border border-black/12 bg-white text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">Country</label>
                  <input
                    type="text"
                    required
                    value={country}
                    onChange={(e) => setCountry(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-lg border border-black/12 bg-white text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold mb-1">Street Address</label>
                <input
                  type="text"
                  required
                  value={addressLine1}
                  onChange={(e) => setAddressLine1(e.target.value)}
                  placeholder="142 Mercer Street, Apt 4B"
                  className="w-full px-3.5 py-2.5 rounded-lg border border-black/12 bg-white text-sm"
                />
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-semibold mb-1">City</label>
                  <input
                    type="text"
                    required
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    placeholder="New York"
                    className="w-full px-3.5 py-2.5 rounded-lg border border-black/12 bg-white text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">State</label>
                  <input
                    type="text"
                    required
                    value={state}
                    onChange={(e) => setState(e.target.value)}
                    placeholder="NY"
                    className="w-full px-3.5 py-2.5 rounded-lg border border-black/12 bg-white text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">Postal Code</label>
                  <input
                    type="text"
                    required
                    value={postalCode}
                    onChange={(e) => setPostalCode(e.target.value)}
                    placeholder="10012"
                    className="w-full px-3.5 py-2.5 rounded-lg border border-black/12 bg-white text-sm"
                  />
                </div>
              </div>
            </div>

            <div className="p-6 sm:p-8 rounded-2xl bg-[#FAF7F8] border border-black/6 space-y-5">
              <h2 className="text-lg font-bold">2. Delivery &amp; Payment Method</h2>

              <div className="grid sm:grid-cols-3 gap-3">
                {[
                  {
                    key: "standard" as const,
                    title: "Standard",
                    sub: "4–5 Days · Free over $150",
                    icon: Truck,
                  },
                  {
                    key: "express" as const,
                    title: "Express Air",
                    sub: "1–2 Days · $24.00",
                    icon: Truck,
                  },
                  {
                    key: "cod" as const,
                    title: "Cash on Delivery",
                    sub: "Pay at door (≤ $500)",
                    icon: Banknote,
                  },
                ].map((opt) => {
                  const Icon = opt.icon;
                  return (
                    <button
                      key={opt.key}
                      type="button"
                      onClick={() => {
                        setDeliveryMethod(opt.key);
                        if (opt.key === "cod") setPaymentMethod("cod");
                        else setPaymentMethod("card");
                      }}
                      className={`p-4 rounded-xl border text-left transition-all ${
                        deliveryMethod === opt.key
                          ? "bg-white border-[#E93D61] ring-2 ring-[#E93D61]/20"
                          : "bg-white/60 border-black/10"
                      }`}
                    >
                      <Icon className="w-4 h-4 text-[#E93D61] mb-2" />
                      <p className="text-sm font-bold">{opt.title}</p>
                      <p className="text-xs text-[#64666D] mt-0.5">{opt.sub}</p>
                    </button>
                  );
                })}
              </div>

              {deliveryMethod !== "cod" && (
                <div className="bg-white p-4 rounded-xl border border-black/8 space-y-3">
                  <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider">
                    <CreditCard className="w-4 h-4 text-[#E93D61]" />
                    <span>Card Reference (Server Verified)</span>
                  </div>
                  <input
                    type="text"
                    maxLength={19}
                    value={cardLast4}
                    onChange={(e) => setCardLast4(e.target.value)}
                    placeholder="•••• •••• •••• 4242"
                    className="w-full px-3.5 py-2.5 rounded-lg border border-black/12 text-sm tabular-nums"
                  />
                </div>
              )}

              <div>
                <label className="block text-xs font-semibold mb-1">Order Notes (Optional)</label>
                <input
                  type="text"
                  value={orderNotes}
                  onChange={(e) => setOrderNotes(e.target.value)}
                  placeholder="Leave with concierge or gift wrap note..."
                  className="w-full px-3.5 py-2.5 rounded-lg border border-black/12 bg-white text-sm"
                />
              </div>
            </div>
          </div>

          <aside className="lg:col-span-5 lg:sticky lg:top-24 p-6 sm:p-8 rounded-2xl bg-white border border-black/10 space-y-5 shadow-sm">
            <h2 className="text-lg font-bold">Order Summary ({cart.itemCount})</h2>
            <div className="space-y-3 max-h-64 overflow-y-auto">
              {cart.items.map((item) => (
                <div key={item.itemKey} className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <img
                      src={item.image}
                      alt={item.title}
                      referrerPolicy="no-referrer"
                      className="w-12 h-14 rounded-lg object-cover shrink-0"
                    />
                    <div className="min-w-0">
                      <p className="text-xs font-semibold truncate">{item.title}</p>
                      <p className="text-[11px] text-[#64666D]">
                        Qty {item.quantity} · {item.size} · {item.color}
                      </p>
                    </div>
                  </div>
                  <span className="text-xs font-bold tabular-nums">${item.lineTotal.toFixed(2)}</span>
                </div>
              ))}
            </div>

            <div className="pt-4 border-t border-black/8 space-y-2 text-sm">
              <div className="flex justify-between text-[#64666D]">
                <span>Subtotal</span>
                <span className="tabular-nums">${cart.subtotal.toFixed(2)}</span>
              </div>
              {cart.discountAmount > 0 && (
                <div className="flex justify-between text-[#E93D61]">
                  <span>Promo ({cart.discountCode})</span>
                  <span className="tabular-nums">-${cart.discountAmount.toFixed(2)}</span>
                </div>
              )}
              <div className="flex justify-between text-[#64666D]">
                <span>Shipping</span>
                <span className="tabular-nums">
                  {deliveryMethod === "express"
                    ? "$24.00"
                    : cart.shippingFee === 0
                    ? "Free"
                    : `$${cart.shippingFee.toFixed(2)}`}
                </span>
              </div>
              <div className="flex justify-between text-[#64666D]">
                <span>Estimated Tax</span>
                <span className="tabular-nums">${cart.taxAmount.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-lg font-bold pt-3 border-t border-black/10">
                <span>Total</span>
                <span className="tabular-nums">
                  $
                  {(
                    cart.total +
                    (deliveryMethod === "express" ? Math.max(0, 24 - cart.shippingFee) : 0)
                  ).toFixed(2)}
                </span>
              </div>
            </div>

            {error && <p className="text-xs font-semibold text-[#E93D61]">{error}</p>}

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3.5 px-6 rounded-full bg-[#E93D61] text-white text-sm font-bold hover:bg-[#D32B4F] transition-colors disabled:opacity-60"
            >
              {submitting ? "Placing Order..." : "Confirm & Place Order"}
            </button>
          </aside>
        </form>
      )}

      {pastOrders.length > 0 && (
        <section className="pt-8 border-t border-black/8 space-y-4">
          <h2 className="text-lg font-bold">Recent Session Orders</h2>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {pastOrders.map((ord) => (
              <div
                key={ord.orderNumber}
                className="p-4 rounded-xl bg-[#FAF7F8] border border-black/6 text-xs space-y-1"
              >
                <p className="font-bold text-sm">Order #{ord.orderNumber}</p>
                <p className="text-[#E93D61] font-semibold">{ord.status}</p>
                <p className="text-[#64666D] tabular-nums">
                  {ord.items.length} line items · Total ${ord.total.toFixed(2)}
                </p>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
