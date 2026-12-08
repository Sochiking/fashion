import type {
  ApiErrorResponse,
  AuthLoginRequest,
  AuthRegisterRequest,
  AuthResponse,
  AuthUser,
  BlogCommentInput,
  BlogPost,
  CartItemInput,
  CartSummary,
  CatalogQueryParams,
  CatalogResponse,
  CheckoutRequest,
  ContactRequest,
  ContactResponse,
  DressingBundleRequest,
  DressingOutfitPreset,
  FaqItem,
  HomeBootstrapResponse,
  NewsletterSubscribeResponse,
  OrderConfirmation,
  Product,
  ProductReviewInput,
  Review,
  StoreAppointmentRequest,
  StoreAppointmentResponse,
  StoreLocation,
} from "@/types/api";

const SESSION_KEY_STORAGE = "glamics_session_id";
const AUTH_TOKEN_STORAGE = "glamics_auth_token";

function getSessionId(): string {
  if (typeof window === "undefined") return "ssr-session";
  let existing = window.localStorage.getItem(SESSION_KEY_STORAGE);
  if (!existing) {
    existing = `glm_${Math.random().toString(36).slice(2, 10)}_${Date.now().toString(36)}`;
    window.localStorage.setItem(SESSION_KEY_STORAGE, existing);
  }
  return existing;
}

export function getStoredAuthToken(): string | null {
  if (typeof window === "undefined") return null;
  return window.localStorage.getItem(AUTH_TOKEN_STORAGE);
}

export function setStoredAuthToken(token: string | null): void {
  if (typeof window === "undefined") return;
  if (token) window.localStorage.setItem(AUTH_TOKEN_STORAGE, token);
  else window.localStorage.removeItem(AUTH_TOKEN_STORAGE);
}

async function request<T>(path: string, init: RequestInit = {}): Promise<T> {
  const headers = new Headers(init.headers);
  headers.set("Content-Type", "application/json");
  headers.set("x-session-id", getSessionId());

  const token = getStoredAuthToken();
  if (token) {
    headers.set("Authorization", `Bearer ${token}`);
  }

  const baseUrl =
    typeof window === "undefined"
      ? process.env.NEXT_PUBLIC_APP_URL || "http://127.0.0.1:3000"
      : "";

  const response = await fetch(`${baseUrl}/api/v1${path}`, {
    ...init,
    headers,
    cache: "no-store",
  });

  if (!response.ok) {
    let detail = `Request failed (${response.status})`;
    try {
      const errBody = (await response.json()) as ApiErrorResponse;
      if (errBody?.detail) detail = errBody.detail;
    } catch {
      // ignore non-json error response
    }
    throw new Error(detail);
  }

  return (await response.json()) as T;
}

export const apiClient = {
  getHome(): Promise<HomeBootstrapResponse> {
    return request<HomeBootstrapResponse>("/home");
  },

  getProducts(params: CatalogQueryParams = {}): Promise<CatalogResponse> {
    const query = new URLSearchParams();
    if (params.category) query.set("category", params.category);
    if (params.subcategory) query.set("subcategory", params.subcategory);
    if (params.tab) query.set("tab", params.tab);
    if (params.q) query.set("q", params.q);
    if (params.sort) query.set("sort", params.sort);
    if (params.minPrice !== undefined) query.set("minPrice", String(params.minPrice));
    if (params.maxPrice !== undefined) query.set("maxPrice", String(params.maxPrice));
    if (params.size) query.set("size", params.size);
    if (params.color) query.set("color", params.color);
    if (params.flashSale) query.set("flashSale", "true");
    if (params.summerEdit) query.set("summerEdit", "true");
    if (params.page) query.set("page", String(params.page));
    if (params.pageSize) query.set("pageSize", String(params.pageSize));
    const qs = query.toString();
    return request<CatalogResponse>(`/products${qs ? `?${qs}` : ""}`);
  },

  getProductDetail(
    slug: string
  ): Promise<{ product: Product; reviews: Review[]; related: Product[] }> {
    return request(`/products/${encodeURIComponent(slug)}`);
  },

  addProductReview(slug: string, payload: ProductReviewInput): Promise<Review> {
    return request<Review>(`/products/${encodeURIComponent(slug)}/reviews`, {
      method: "POST",
      body: JSON.stringify(payload),
    });
  },

  getOutfitPresets(): Promise<DressingOutfitPreset[]> {
    return request<DressingOutfitPreset[]>("/outfits");
  },

  getCart(): Promise<CartSummary> {
    return request<CartSummary>("/cart");
  },

  addToCart(payload: CartItemInput): Promise<CartSummary> {
    return request<CartSummary>("/cart/items", {
      method: "POST",
      body: JSON.stringify(payload),
    });
  },

  updateCartQuantity(itemKey: string, quantity: number): Promise<CartSummary> {
    return request<CartSummary>(`/cart/items/${encodeURIComponent(itemKey)}`, {
      method: "PATCH",
      body: JSON.stringify({ quantity }),
    });
  },

  removeCartItem(itemKey: string): Promise<CartSummary> {
    return request<CartSummary>(`/cart/items/${encodeURIComponent(itemKey)}`, {
      method: "DELETE",
    });
  },

  applyPromo(code: string): Promise<CartSummary> {
    return request<CartSummary>("/cart/promo", {
      method: "POST",
      body: JSON.stringify({ code }),
    });
  },

  removePromo(): Promise<CartSummary> {
    return request<CartSummary>("/cart/promo", {
      method: "DELETE",
    });
  },

  addBundleToCart(payload: DressingBundleRequest): Promise<CartSummary> {
    return request<CartSummary>("/cart/bundle", {
      method: "POST",
      body: JSON.stringify(payload),
    });
  },

  toggleWishlist(productId: string): Promise<CartSummary> {
    return request<CartSummary>(`/wishlist/${encodeURIComponent(productId)}`, {
      method: "POST",
    });
  },

  checkout(payload: CheckoutRequest): Promise<OrderConfirmation> {
    return request<OrderConfirmation>("/checkout", {
      method: "POST",
      body: JSON.stringify(payload),
    });
  },

  listOrders(): Promise<OrderConfirmation[]> {
    return request<OrderConfirmation[]>("/orders");
  },

  register(payload: AuthRegisterRequest): Promise<AuthResponse> {
    return request<AuthResponse>("/auth/register", {
      method: "POST",
      body: JSON.stringify(payload),
    });
  },

  login(payload: AuthLoginRequest): Promise<AuthResponse> {
    return request<AuthResponse>("/auth/login", {
      method: "POST",
      body: JSON.stringify(payload),
    });
  },

  getMe(): Promise<AuthUser> {
    return request<AuthUser>("/auth/me");
  },

  listBlogs(category?: string): Promise<BlogPost[]> {
    const qs = category && category !== "all" ? `?category=${encodeURIComponent(category)}` : "";
    return request<BlogPost[]>(`/blogs${qs}`);
  },

  getBlog(slug: string): Promise<BlogPost> {
    return request<BlogPost>(`/blogs/${encodeURIComponent(slug)}`);
  },

  addBlogComment(slug: string, payload: BlogCommentInput): Promise<BlogPost> {
    return request<BlogPost>(`/blogs/${encodeURIComponent(slug)}/comments`, {
      method: "POST",
      body: JSON.stringify(payload),
    });
  },

  listReviews(rating?: number): Promise<Review[]> {
    const qs = rating ? `?rating=${rating}` : "";
    return request<Review[]>(`/reviews${qs}`);
  },

  listStores(city?: string): Promise<StoreLocation[]> {
    const qs = city && city !== "all" ? `?city=${encodeURIComponent(city)}` : "";
    return request<StoreLocation[]>(`/stores${qs}`);
  },

  bookAppointment(payload: StoreAppointmentRequest): Promise<StoreAppointmentResponse> {
    return request<StoreAppointmentResponse>("/stores/appointments", {
      method: "POST",
      body: JSON.stringify(payload),
    });
  },

  listFaqs(category?: string): Promise<FaqItem[]> {
    const qs = category && category !== "all" ? `?category=${encodeURIComponent(category)}` : "";
    return request<FaqItem[]>(`/faqs${qs}`);
  },

  subscribeNewsletter(email: string): Promise<NewsletterSubscribeResponse> {
    return request<NewsletterSubscribeResponse>("/newsletter", {
      method: "POST",
      body: JSON.stringify({ email }),
    });
  },

  submitContact(payload: ContactRequest): Promise<ContactResponse> {
    return request<ContactResponse>("/contact", {
      method: "POST",
      body: JSON.stringify(payload),
    });
  },
};
