"use client";

import React, { createContext, useCallback, useContext, useEffect, useState } from "react";
import Link from "next/link";
import { X, Trash2, Plus, Minus, ShoppingBag, ArrowRight, Check } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { apiClient, getStoredAuthToken, setStoredAuthToken } from "@/lib/api-client";
import type { AuthUser, CartSummary, Product } from "@/types/api";

interface StoreContextValue {
  cart: CartSummary;
  user: AuthUser | null;
  cartDrawerOpen: boolean;
  quickViewProduct: Product | null;
  toastMessage: string | null;
  isSyncing: boolean;
  openCartDrawer: () => void;
  closeCartDrawer: () => void;
  openQuickView: (product: Product) => void;
  closeQuickView: () => void;
  addToCart: (productId: string, size?: string, color?: string, quantity?: number) => Promise<void>;
  updateQuantity: (itemKey: string, quantity: number) => Promise<void>;
  removeItem: (itemKey: string) => Promise<void>;
  applyPromo: (code: string) => Promise<void>;
  removePromo: () => Promise<void>;
  toggleWishlist: (productId: string) => Promise<void>;
  refreshCart: () => Promise<void>;
  setAuthSession: (user: AuthUser, token: string) => void;
  logout: () => void;
  showToast: (msg: string) => void;
}

const EMPTY_CART: CartSummary = {
  items: [],
  itemCount: 0,
  subtotal: 0,
  discountCode: null,
  discountAmount: 0,
  shippingFee: 0,
  freeShippingThreshold: 150,
  amountToFreeShipping: 150,
  taxAmount: 0,
  total: 0,
  wishlistIds: [],
};

const StoreContext = createContext<StoreContextValue | null>(null);

export function useStore(): StoreContextValue {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error("useStore must be used inside StoreProvider");
  return ctx;
}

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [cart, setCart] = useState<CartSummary>(EMPTY_CART);
  const [user, setUser] = useState<AuthUser | null>(null);
  const [cartDrawerOpen, setCartDrawerOpen] = useState(false);
  const [quickViewProduct, setQuickViewProduct] = useState<Product | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [isSyncing, setIsSyncing] = useState(false);

  // Quick-view state
  const [qvSize, setQvSize] = useState("");
  const [qvColor, setQvColor] = useState("");
  const [qvQty, setQvQty] = useState(1);

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
  }, []);

  useEffect(() => {
    if (!toastMessage) return;
    const t = setTimeout(() => setToastMessage(null), 3200);
    return () => clearTimeout(t);
  }, [toastMessage]);

  const refreshCart = useCallback(async () => {
    try {
      const next = await apiClient.getCart();
      setCart(next);
    } catch {
      // keep existing state on transient read error
    }
  }, []);

  useEffect(() => {
    void refreshCart();
    const token = getStoredAuthToken();
    if (token) {
      apiClient
        .getMe()
        .then((u) => setUser(u))
        .catch(() => {
          setStoredAuthToken(null);
          setUser(null);
        });
    }
  }, [refreshCart]);

  const openQuickView = useCallback((product: Product) => {
    setQuickViewProduct(product);
    setQvSize(product.sizes[0] ?? "M");
    setQvColor(product.colors[0]?.name ?? "Default");
    setQvQty(1);
  }, []);

  const addToCart = useCallback(
    async (productId: string, size = "M", color = "Default", quantity = 1) => {
      setIsSyncing(true);
      try {
        const updated = await apiClient.addToCart({ productId, size, color, quantity });
        setCart(updated);
        setCartDrawerOpen(true);
        showToast("Added to your shopping bag");
      } catch (err) {
        showToast(err instanceof Error ? err.message : "Could not add item");
      } finally {
        setIsSyncing(false);
      }
    },
    [showToast]
  );

  const updateQuantity = useCallback(
    async (itemKey: string, quantity: number) => {
      setIsSyncing(true);
      try {
        const updated = await apiClient.updateCartQuantity(itemKey, quantity);
        setCart(updated);
      } finally {
        setIsSyncing(false);
      }
    },
    []
  );

  const removeItem = useCallback(
    async (itemKey: string) => {
      setIsSyncing(true);
      try {
        const updated = await apiClient.removeCartItem(itemKey);
        setCart(updated);
        showToast("Item removed from bag");
      } finally {
        setIsSyncing(false);
      }
    },
    [showToast]
  );

  const applyPromo = useCallback(
    async (code: string) => {
      setIsSyncing(true);
      try {
        const updated = await apiClient.applyPromo(code);
        setCart(updated);
        showToast(`Promo ${updated.discountCode} applied`);
      } finally {
        setIsSyncing(false);
      }
    },
    [showToast]
  );

  const removePromo = useCallback(async () => {
    setIsSyncing(true);
    try {
      const updated = await apiClient.removePromo();
      setCart(updated);
    } finally {
      setIsSyncing(false);
    }
  }, []);

  const toggleWishlist = useCallback(
    async (productId: string) => {
      try {
        const updated = await apiClient.toggleWishlist(productId);
        setCart(updated);
        const saved = updated.wishlistIds.includes(productId);
        showToast(saved ? "Saved to wishlist" : "Removed from wishlist");
      } catch (err) {
        showToast(err instanceof Error ? err.message : "Unable to update wishlist");
      }
    },
    [showToast]
  );

  const setAuthSession = useCallback((nextUser: AuthUser, token: string) => {
    setStoredAuthToken(token);
    setUser(nextUser);
  }, []);

  const logout = useCallback(() => {
    setStoredAuthToken(null);
    setUser(null);
    showToast("Signed out");
  }, [showToast]);

  const freeShippingProgress = Math.min(
    100,
    Math.round(((cart.freeShippingThreshold - cart.amountToFreeShipping) / cart.freeShippingThreshold) * 100)
  );

  return (
    <StoreContext.Provider
      value={{
        cart,
        user,
        cartDrawerOpen,
        quickViewProduct,
        toastMessage,
        isSyncing,
        openCartDrawer: () => setCartDrawerOpen(true),
        closeCartDrawer: () => setCartDrawerOpen(false),
        openQuickView,
        closeQuickView: () => setQuickViewProduct(null),
        addToCart,
        updateQuantity,
        removeItem,
        applyPromo,
        removePromo,
        toggleWishlist,
        refreshCart,
        setAuthSession,
        logout,
        showToast,
      }}
    >
      {children}

      {/* Global Toast Notification */}
      <AnimatePresence>
        {toastMessage && (
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 16 }}
            transition={{ duration: 0.18 }}
            role="status"
            className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 flex items-center gap-2.5 bg-[#141416] text-white text-sm font-medium px-4 py-2.5 rounded-full shadow-xl"
          >
            <Check className="w-4 h-4 text-[#E93D61]" />
            <span>{toastMessage}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Slide-Over Cart Drawer */}
      <AnimatePresence>
        {cartDrawerOpen && (
          <div className="fixed inset-0 z-50 flex justify-end">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/45 backdrop-blur-[2px]"
              onClick={() => setCartDrawerOpen(false)}
            />
            <motion.aside
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
              className="relative z-10 w-full max-w-md bg-white h-full flex flex-col shadow-2xl"
            >
            <div className="flex items-center justify-between px-6 py-4 border-b border-black/8">
              <div className="flex items-center gap-2.5">
                <ShoppingBag className="w-5 h-5 text-[#E93D61]" />
                <h2 className="text-base font-semibold tracking-tight">
                  Shopping Bag ({cart.itemCount})
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setCartDrawerOpen(false)}
                aria-label="Close shopping bag"
                className="p-2 rounded-full hover:bg-black/5 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {cart.itemCount > 0 && (
              <div className="px-6 py-3 bg-[#FAF7F8] border-b border-black/5">
                <p className="text-xs font-medium text-[#141416] mb-1.5">
                  {cart.amountToFreeShipping <= 0
                    ? "You unlocked complimentary express shipping."
                    : `Add $${cart.amountToFreeShipping.toFixed(2)} more for free shipping`}
                </p>
                <div className="w-full h-1.5 bg-black/10 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-[#E93D61] transition-all duration-300"
                    style={{ width: `${freeShippingProgress}%` }}
                  />
                </div>
              </div>
            )}

            <div className="flex-1 overflow-y-auto px-6 py-4 divide-y divide-black/6">
              {cart.items.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-center py-12">
                  <div className="w-14 h-14 rounded-full bg-[#FAF7F8] flex items-center justify-center mb-4">
                    <ShoppingBag className="w-6 h-6 text-[#E93D61]" />
                  </div>
                  <p className="text-base font-semibold mb-1">Your bag is empty</p>
                  <p className="text-sm text-[#64666D] max-w-xs mb-6">
                    Explore our seasonal knitwear, tailored linen, and atelier accessories.
                  </p>
                  <Link
                    href="/shop"
                    onClick={() => setCartDrawerOpen(false)}
                    className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#E93D61] text-white text-sm font-medium rounded-full hover:bg-[#D32B4F] transition-colors"
                  >
                    Browse Collection <ArrowRight className="w-4 h-4" />
                  </Link>
                </div>
              ) : (
                cart.items.map((item) => (
                  <div key={item.itemKey} className="py-4 flex gap-4">
                    <Link
                      href={`/shop/${item.slug}`}
                      onClick={() => setCartDrawerOpen(false)}
                      className="w-20 h-24 rounded-lg overflow-hidden bg-[#F6F6F7] shrink-0"
                    >
                      <img
                        src={item.image}
                        alt={item.title}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover"
                      />
                    </Link>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2">
                        <Link
                          href={`/shop/${item.slug}`}
                          onClick={() => setCartDrawerOpen(false)}
                          className="text-sm font-semibold text-[#141416] hover:text-[#E93D61] truncate"
                        >
                          {item.title}
                        </Link>
                        <button
                          type="button"
                          onClick={() => void removeItem(item.itemKey)}
                          aria-label={`Remove ${item.title}`}
                          className="text-[#64666D] hover:text-[#E93D61] p-1"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                      <p className="text-xs text-[#64666D] mt-0.5">
                        Size {item.size} · {item.color}
                      </p>
                      <div className="mt-3 flex items-center justify-between">
                        <div className="inline-flex items-center border border-black/12 rounded-full">
                          <button
                            type="button"
                            disabled={isSyncing}
                            onClick={() => void updateQuantity(item.itemKey, item.quantity - 1)}
                            aria-label="Decrease quantity"
                            className="p-1.5 hover:text-[#E93D61]"
                          >
                            <Minus className="w-3.5 h-3.5" />
                          </button>
                          <span className="px-2.5 text-xs font-semibold tabular-nums">
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            disabled={isSyncing}
                            onClick={() => void updateQuantity(item.itemKey, item.quantity + 1)}
                            aria-label="Increase quantity"
                            className="p-1.5 hover:text-[#E93D61]"
                          >
                            <Plus className="w-3.5 h-3.5" />
                          </button>
                        </div>
                        <span className="text-sm font-semibold tabular-nums">
                          ${item.lineTotal.toFixed(2)}
                        </span>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>

            {cart.items.length > 0 && (
              <div className="p-6 border-t border-black/8 bg-[#FAF7F8] space-y-4">
                <div className="space-y-1.5 text-sm">
                  <div className="flex justify-between text-[#64666D]">
                    <span>Subtotal</span>
                    <span className="tabular-nums font-medium text-[#141416]">
                      ${cart.subtotal.toFixed(2)}
                    </span>
                  </div>
                  {cart.discountAmount > 0 && (
                    <div className="flex justify-between text-[#E93D61]">
                      <span>Promo ({cart.discountCode})</span>
                      <span className="tabular-nums font-medium">
                        -${cart.discountAmount.toFixed(2)}
                      </span>
                    </div>
                  )}
                  <div className="flex justify-between text-[#64666D]">
                    <span>Estimated Shipping</span>
                    <span className="tabular-nums font-medium text-[#141416]">
                      {cart.shippingFee === 0 ? "Free" : `$${cart.shippingFee.toFixed(2)}`}
                    </span>
                  </div>
                  <div className="flex justify-between text-base font-bold pt-2 border-t border-black/8">
                    <span>Total</span>
                    <span className="tabular-nums">${cart.total.toFixed(2)}</span>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <Link
                    href="/cart"
                    onClick={() => setCartDrawerOpen(false)}
                    className="py-2.5 px-4 text-center text-sm font-semibold border border-[#141416] rounded-full hover:bg-black/5 transition-colors"
                  >
                    View Cart
                  </Link>
                  <Link
                    href="/checkout"
                    onClick={() => setCartDrawerOpen(false)}
                    className="py-2.5 px-4 text-center text-sm font-semibold bg-[#E93D61] text-white rounded-full hover:bg-[#D32B4F] transition-colors"
                  >
                    Checkout
                  </Link>
                </div>
              </div>
            )}
            </motion.aside>
          </div>
        )}
      </AnimatePresence>

      {/* Quick View Modal */}
      <AnimatePresence>
        {quickViewProduct && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/50 backdrop-blur-[2px]"
              onClick={() => setQuickViewProduct(null)}
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 12 }}
              transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
              className="relative z-10 w-full max-w-2xl bg-white rounded-2xl overflow-hidden shadow-2xl grid md:grid-cols-2"
            >
            <button
              type="button"
              onClick={() => setQuickViewProduct(null)}
              aria-label="Close quick view"
              className="absolute top-3 right-3 z-20 p-2 bg-white/90 rounded-full hover:bg-white shadow"
            >
              <X className="w-4 h-4" />
            </button>
            <div className="bg-[#F6F6F7] aspect-[4/5] md:aspect-auto">
              <img
                src={quickViewProduct.image}
                alt={quickViewProduct.title}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            </div>
            <div className="p-6 flex flex-col justify-between gap-5">
              <div>
                <p className="text-xs font-medium text-[#64666D] tracking-wide uppercase">
                  {quickViewProduct.subtitle}
                </p>
                <h3 className="text-xl font-bold mt-1">{quickViewProduct.title}</h3>
                <div className="flex items-baseline gap-2.5 mt-2">
                  <span className="text-lg font-bold text-[#E93D61] tabular-nums">
                    ${quickViewProduct.price.toFixed(2)}
                  </span>
                  {quickViewProduct.originalPrice > quickViewProduct.price && (
                    <span className="text-sm text-[#64666D] line-through tabular-nums">
                      ${quickViewProduct.originalPrice.toFixed(2)}
                    </span>
                  )}
                </div>
                <p className="text-sm text-[#64666D] mt-3 leading-relaxed line-clamp-3">
                  {quickViewProduct.description}
                </p>

                <div className="mt-4">
                  <p className="text-xs font-semibold mb-2">Color: {qvColor}</p>
                  <div className="flex gap-2">
                    {quickViewProduct.colors.map((c) => (
                      <button
                        key={c.name}
                        type="button"
                        onClick={() => setQvColor(c.name)}
                        aria-label={c.name}
                        className={`w-7 h-7 rounded-full border-2 transition-transform ${
                          qvColor === c.name ? "border-[#E93D61] scale-110" : "border-black/15"
                        }`}
                        style={{ backgroundColor: c.hex }}
                      />
                    ))}
                  </div>
                </div>

                <div className="mt-4">
                  <p className="text-xs font-semibold mb-2">Size: {qvSize}</p>
                  <div className="flex flex-wrap gap-2">
                    {quickViewProduct.sizes.map((sz) => (
                      <button
                        key={sz}
                        type="button"
                        onClick={() => setQvSize(sz)}
                        className={`px-3 py-1.5 text-xs font-semibold rounded-md border transition-colors ${
                          qvSize === sz
                            ? "bg-[#141416] text-white border-[#141416]"
                            : "border-black/15 hover:border-black"
                        }`}
                      >
                        {sz}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="space-y-2.5">
                <div className="flex items-center gap-3">
                  <div className="inline-flex items-center border border-black/15 rounded-full">
                    <button
                      type="button"
                      onClick={() => setQvQty((q) => Math.max(1, q - 1))}
                      className="p-2"
                    >
                      <Minus className="w-3.5 h-3.5" />
                    </button>
                    <span className="px-3 text-xs font-semibold tabular-nums">{qvQty}</span>
                    <button
                      type="button"
                      onClick={() => setQvQty((q) => Math.min(10, q + 1))}
                      className="p-2"
                    >
                      <Plus className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      const target = quickViewProduct;
                      setQuickViewProduct(null);
                      void addToCart(target.id, qvSize, qvColor, qvQty);
                    }}
                    className="flex-1 py-2.5 px-5 bg-[#E93D61] text-white text-sm font-semibold rounded-full hover:bg-[#D32B4F] transition-colors"
                  >
                    Add to Bag
                  </button>
                </div>
                <Link
                  href={`/shop/${quickViewProduct.slug}`}
                  onClick={() => setQuickViewProduct(null)}
                  className="block text-center text-xs font-semibold text-[#64666D] hover:text-[#141416] underline"
                >
                  View Full Product Details
                </Link>
              </div>
            </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </StoreContext.Provider>
  );
}
