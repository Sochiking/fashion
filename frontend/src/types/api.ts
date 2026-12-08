export type PrimaryCategory =
  | "women"
  | "men"
  | "kids"
  | "jewellery"
  | "accessories"
  | "shoes"
  | "hoodies"
  | "bags";

export type ProductTabFilter = "all" | "best-selling" | "on-selling" | "top-rating";

export type SortOption = "featured" | "price-asc" | "price-desc" | "rating" | "newest";

export interface ProductColorOption {
  name: string;
  hex: string;
}

export interface Product {
  id: string;
  slug: string;
  title: string;
  subtitle: string;
  category: PrimaryCategory;
  subcategory: string;
  price: number;
  originalPrice: number;
  discountPercent: number;
  rating: number;
  reviewCount: number;
  soldCount: number;
  inStock: boolean;
  stockCount: number;
  isFlashSale: boolean;
  isBestSelling: boolean;
  isSummerEdit: boolean;
  isFeatured: boolean;
  image: string;
  gallery: string[];
  sizes: string[];
  colors: ProductColorOption[];
  description: string;
  fabricAndCare: string[];
  sku: string;
}

export interface QuickCategory {
  id: string;
  label: string;
  slug: string;
  itemCount: number;
  image: string;
}

export interface CollectionHighlight {
  id: string;
  title: string;
  eyebrow: string;
  subtitle: string;
  ctaLabel: string;
  href: string;
  image: string;
  accentTone: "rose" | "amber" | "sky";
}

export interface HeroSlide {
  id: string;
  kicker: string;
  headline: string;
  startingPrice: string;
  ctaLabel: string;
  href: string;
  image: string;
  secondaryImage: string;
}

export interface Review {
  id: string;
  productId: string | null;
  productTitle: string | null;
  authorName: string;
  authorRole: string;
  avatar: string;
  rating: number;
  title: string;
  comment: string;
  verifiedPurchase: boolean;
  createdAt: string;
}

export interface ProductReviewInput {
  authorName: string;
  authorRole?: string;
  rating: number;
  title: string;
  comment: string;
}

export interface BlogComment {
  id: string;
  authorName: string;
  comment: string;
  createdAt: string;
}

export interface BlogCommentInput {
  authorName: string;
  comment: string;
}

export interface BlogPost {
  id: string;
  slug: string;
  title: string;
  category: string;
  author: string;
  authorRole: string;
  publishedDay: string;
  publishedMonth: string;
  publishedAt: string;
  readTime: string;
  excerpt: string;
  content: string[];
  image: string;
  tags: string[];
  comments: BlogComment[];
}

export interface CatalogFacets {
  categories: Array<{ key: string; label: string; count: number }>;
  sizes: string[];
  priceRange: { min: number; max: number };
}

export interface CatalogResponse {
  items: Product[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
  facets: CatalogFacets;
}

export interface CatalogQueryParams {
  category?: string;
  subcategory?: string;
  tab?: ProductTabFilter;
  q?: string;
  sort?: SortOption;
  minPrice?: number;
  maxPrice?: number;
  size?: string;
  color?: string;
  flashSale?: boolean;
  summerEdit?: boolean;
  page?: number;
  pageSize?: number;
}

export interface CartItemInput {
  productId: string;
  quantity: number;
  size: string;
  color: string;
}

export interface CartQuantityUpdate {
  quantity: number;
}

export interface CartLineItem {
  itemKey: string;
  productId: string;
  slug: string;
  title: string;
  subtitle: string;
  image: string;
  unitPrice: number;
  originalPrice: number;
  quantity: number;
  size: string;
  color: string;
  lineTotal: number;
}

export interface CartSummary {
  items: CartLineItem[];
  itemCount: number;
  subtotal: number;
  discountCode: string | null;
  discountAmount: number;
  shippingFee: number;
  freeShippingThreshold: number;
  amountToFreeShipping: number;
  taxAmount: number;
  total: number;
  wishlistIds: string[];
}

export interface CartPromoRequest {
  code: string;
}

export interface DressingOutfitPreset {
  id: string;
  name: string;
  occasion: string;
  stylistNote: string;
  productIds: string[];
  bundleDiscountPercent: number;
}

export interface DressingBundleRequest {
  productIds: string[];
  sizes?: Record<string, string>;
}

export interface CheckoutShippingAddress {
  fullName: string;
  email: string;
  phone: string;
  addressLine1: string;
  city: string;
  state: string;
  postalCode: string;
  country: string;
}

export interface CheckoutRequest {
  shippingAddress: CheckoutShippingAddress;
  deliveryMethod: "standard" | "express" | "cod";
  paymentMethod: "card" | "cod";
  cardLast4?: string;
  orderNotes?: string;
}

export interface OrderItemSnapshot {
  productId: string;
  title: string;
  image: string;
  size: string;
  color: string;
  quantity: number;
  unitPrice: number;
  lineTotal: number;
}

export interface OrderConfirmation {
  orderNumber: string;
  status: string;
  createdAt: string;
  deliveryMethod: "standard" | "express" | "cod";
  paymentMethod: "card" | "cod";
  estimatedDelivery: string;
  shippingAddress: CheckoutShippingAddress;
  items: OrderItemSnapshot[];
  subtotal: number;
  discountAmount: number;
  shippingFee: number;
  taxAmount: number;
  total: number;
}

export interface StoreLocation {
  id: string;
  name: string;
  city: string;
  country: string;
  address: string;
  phone: string;
  email: string;
  hours: string;
  services: string[];
  image: string;
}

export interface StoreAppointmentRequest {
  storeId: string;
  fullName: string;
  email: string;
  preferredDate: string;
  service: string;
  notes?: string;
}

export interface StoreAppointmentResponse {
  appointmentId: string;
  storeName: string;
  preferredDate: string;
  service: string;
  message: string;
}

export interface FaqItem {
  id: string;
  category: "Orders & Shipping" | "Returns & Exchanges" | "Sizing & Care" | "Payments & Promos";
  question: string;
  answer: string;
}

export interface NewsletterSubscribeRequest {
  email: string;
}

export interface NewsletterSubscribeResponse {
  subscribed: boolean;
  email: string;
  promoCode: string;
  message: string;
}

export interface ContactRequest {
  fullName: string;
  email: string;
  subject: string;
  message: string;
}

export interface ContactResponse {
  ticketId: string;
  message: string;
}

export interface AuthRegisterRequest {
  fullName: string;
  email: string;
  password: string;
}

export interface AuthLoginRequest {
  email: string;
  password: string;
}

export interface AuthUser {
  id: string;
  fullName: string;
  email: string;
  role: "customer" | "vip";
  createdAt: string;
}

export interface AuthResponse {
  accessToken: string;
  tokenType: "bearer";
  user: AuthUser;
}

export interface HomeBootstrapResponse {
  heroSlides: HeroSlide[];
  quickCategories: QuickCategory[];
  summerCollection: Product[];
  topSellingByTab: Record<ProductTabFilter, Product[]>;
  collectionHighlights: CollectionHighlight[];
  flashSaleProducts: Product[];
  featuredReviews: Review[];
  latestBlogs: BlogPost[];
  flashSaleEndsAt: string;
}

export interface ApiErrorResponse {
  detail: string;
  code?: string;
}
