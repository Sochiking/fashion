import { serverEngine } from "@/lib/server-engine";
import type {
  BlogPost,
  CatalogQueryParams,
  CatalogResponse,
  DressingOutfitPreset,
  FaqItem,
  HomeBootstrapResponse,
  Product,
  Review,
  StoreLocation,
} from "@/types/api";

async function fetchFromFastApiOrFallback<T>(
  path: string,
  fallback: () => T
): Promise<T> {
  const fastApiUrl = process.env.FASTAPI_URL?.replace(/\/$/, "");
  if (fastApiUrl) {
    try {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 1200);
      const res = await fetch(`${fastApiUrl}/api/v1${path}`, {
        cache: "no-store",
        signal: controller.signal,
      });
      clearTimeout(timer);
      if (res.ok) {
        return (await res.json()) as T;
      }
    } catch {
      // Fallback seamlessly to local serverEngine when external FastAPI is offline
    }
  }
  return fallback();
}

export async function fetchHomeBootstrapServer(): Promise<HomeBootstrapResponse> {
  return fetchFromFastApiOrFallback("/home", () => serverEngine.getHomeBootstrap());
}

export async function fetchCatalogServer(
  params: CatalogQueryParams = {}
): Promise<CatalogResponse> {
  const qs = new URLSearchParams();
  if (params.category) qs.set("category", params.category);
  if (params.subcategory) qs.set("subcategory", params.subcategory);
  if (params.tab) qs.set("tab", params.tab);
  if (params.q) qs.set("q", params.q);
  if (params.sort) qs.set("sort", params.sort);
  if (params.minPrice !== undefined) qs.set("minPrice", String(params.minPrice));
  if (params.maxPrice !== undefined) qs.set("maxPrice", String(params.maxPrice));
  if (params.size) qs.set("size", params.size);
  if (params.color) qs.set("color", params.color);
  if (params.flashSale) qs.set("flashSale", "true");
  if (params.summerEdit) qs.set("summerEdit", "true");
  if (params.page) qs.set("page", String(params.page));
  if (params.pageSize) qs.set("pageSize", String(params.pageSize));
  const query = qs.toString();

  return fetchFromFastApiOrFallback(
    `/products${query ? `?${query}` : ""}`,
    () => serverEngine.queryCatalog(params)
  );
}

export async function fetchProductDetailServer(
  slug: string
): Promise<{ product: Product; reviews: Review[]; related: Product[] } | null> {
  return fetchFromFastApiOrFallback(
    `/products/${encodeURIComponent(slug)}`,
    () => serverEngine.getProductDetail(slug)
  );
}

export async function fetchOutfitsServer(): Promise<DressingOutfitPreset[]> {
  return fetchFromFastApiOrFallback("/outfits", () => serverEngine.getOutfitPresets());
}

export async function fetchBlogsServer(category?: string): Promise<BlogPost[]> {
  const qs =
    category && category !== "all" ? `?category=${encodeURIComponent(category)}` : "";
  return fetchFromFastApiOrFallback(`/blogs${qs}`, () =>
    serverEngine.listBlogs(category)
  );
}

export async function fetchBlogDetailServer(slug: string): Promise<BlogPost | null> {
  return fetchFromFastApiOrFallback(`/blogs/${encodeURIComponent(slug)}`, () =>
    serverEngine.getBlog(slug)
  );
}

export async function fetchReviewsServer(rating?: number): Promise<Review[]> {
  const qs = rating ? `?rating=${rating}` : "";
  return fetchFromFastApiOrFallback(`/reviews${qs}`, () =>
    serverEngine.listReviews(rating)
  );
}

export async function fetchStoresServer(city?: string): Promise<StoreLocation[]> {
  const qs = city && city !== "all" ? `?city=${encodeURIComponent(city)}` : "";
  return fetchFromFastApiOrFallback(`/stores${qs}`, () =>
    serverEngine.listStores(city)
  );
}

export async function fetchFaqsServer(category?: string): Promise<FaqItem[]> {
  const qs =
    category && category !== "all" ? `?category=${encodeURIComponent(category)}` : "";
  return fetchFromFastApiOrFallback(`/faqs${qs}`, () => serverEngine.listFaqs(category));
}
