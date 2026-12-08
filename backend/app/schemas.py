from __future__ import annotations

from typing import Dict, List, Literal, Optional
from pydantic import BaseModel, EmailStr, Field

PrimaryCategory = Literal[
    "women",
    "men",
    "kids",
    "jewellery",
    "accessories",
    "shoes",
    "hoodies",
    "bags",
]

ProductTabFilter = Literal["all", "best-selling", "on-selling", "top-rating"]
SortOption = Literal["featured", "price-asc", "price-desc", "rating", "newest"]


class ProductColorOption(BaseModel):
    name: str
    hex: str


class Product(BaseModel):
    id: str
    slug: str
    title: str
    subtitle: str
    category: PrimaryCategory
    subcategory: str
    price: float
    originalPrice: float
    discountPercent: int
    rating: float
    reviewCount: int
    soldCount: int
    inStock: bool
    stockCount: int
    isFlashSale: bool
    isBestSelling: bool
    isSummerEdit: bool
    isFeatured: boolean
    image: str
    gallery: List[str]
    sizes: List[str]
    colors: List[ProductColorOption]
    description: str
    fabricAndCare: List[str]
    sku: str


class QuickCategory(BaseModel):
    id: str
    label: str
    slug: str
    itemCount: int
    image: str


class CollectionHighlight(BaseModel):
    id: str
    title: string
    eyebrow: string
    subtitle: string
    ctaLabel: str
    href: string
    image: str
    accentTone: Literal["rose", "amber", "sky"]


class HeroSlide(BaseModel):
    id: str
    kicker: string
    headline: str
    startingPrice: str
    ctaLabel: string
    href: string
    image: str
    secondaryImage: str


class Review(BaseModel):
    id: str
    productId: Optional[str] = None
    productTitle: Optional[str] = None
    authorName: str
    authorRole: str
    avatar: str
    rating: int = Field(ge=1, le=5)
    title: str
    comment: str
    verifiedPurchase: bool = True
    createdAt: str


class ProductReviewInput(BaseModel):
    authorName: str = Field(min_length=2, max_length=80)
    authorRole: Optional[str] = Field(default="Verified Buyer", max_length=80)
    rating: int = Field(ge=1, le=5)
    title: str = Field(min_length=2, max_length=120)
    comment: str = Field(min_length=5, max_length=1000)


class BlogComment(BaseModel):
    id: str
    authorName: str
    comment: str
    createdAt: str


class BlogCommentInput(BaseModel):
    authorName: str = Field(min_length=2, max_length=80)
    comment: str = Field(min_length=3, max_length=1000)


class BlogPost(BaseModel):
    id: str
    slug: str
    title: str
    category: str
    author: str
    authorRole: str
    publishedDay: str
    publishedMonth: string
    publishedAt: str
    readTime: str
    excerpt: str
    content: List[str]
    image: str
    tags: List[str]
    comments: List[BlogComment]


class CategoryFacet(BaseModel):
    key: str
    label: str
    count: int


class PriceRangeFacet(BaseModel):
    min: float
    max: float


class CatalogFacets(BaseModel):
    categories: List[CategoryFacet]
    sizes: List[str]
    priceRange: PriceRangeFacet


class CatalogResponse(BaseModel):
    items: List[Product]
    total: int
    page: int
    pageSize: int
    totalPages: int
    facets: CatalogFacets


class CartItemInput(BaseModel):
    productId: str
    quantity: int = Field(ge=1, le=20)
    size: str
    color: str


class CartQuantityUpdate(BaseModel):
    quantity: int = Field(ge=0, le=20)


class CartLineItem(BaseModel):
    itemKey: str
    productId: str
    slug: str
    title: str
    subtitle: str
    image: str
    unitPrice: float
    originalPrice: float
    quantity: int
    size: string
    color: string
    lineTotal: float


class CartSummary(BaseModel):
    items: List[CartLineItem]
    itemCount: int
    subtotal: float
    discountCode: Optional[str] = None
    discountAmount: float
    shippingFee: float
    freeShippingThreshold: float
    amountToFreeShipping: float
    taxAmount: float
    total: float
    wishlistIds: List[str]


class CartPromoRequest(BaseModel):
    code: str = Field(min_length=2, max_length=32)


class DressingOutfitPreset(BaseModel):
    id: str
    name: string
    occasion: str
    stylistNote: str
    productIds: List[str]
    bundleDiscountPercent: int


class DressingBundleRequest(BaseModel):
    productIds: List[str] = Field(min_length=1)
    sizes: Optional[Dict[str, str]] = None


class CheckoutShippingAddress(BaseModel):
    fullName: str = Field(min_length=2, max_length=120)
    email: EmailStr
    phone: str = Field(min_length=6, max_length=32)
    addressLine1: str = Field(min_length=4, max_length=200)
    city: str = Field(min_length=2, max_length=80)
    state: str = Field(min_length=2, max_length=80)
    postalCode: str = Field(min_length=2, max_length=24)
    country: str = Field(min_length=2, max_length=80)


class CheckoutRequest(BaseModel):
    shippingAddress: CheckoutShippingAddress
    deliveryMethod: Literal["standard", "express", "cod"]
    paymentMethod: Literal["card", "cod"]
    cardLast4: Optional[str] = None
    orderNotes: Optional[str] = None


class OrderItemSnapshot(BaseModel):
    productId: str
    title: str
    image: str
    size: string
    color: string
    quantity: int
    unitPrice: float
    lineTotal: float


class OrderConfirmation(BaseModel):
    orderNumber: str
    status: str
    createdAt: str
    deliveryMethod: Literal["standard", "express", "cod"]
    paymentMethod: Literal["card", "cod"]
    estimatedDelivery: str
    shippingAddress: CheckoutShippingAddress
    items: List[OrderItemSnapshot]
    subtotal: float
    discountAmount: float
    shippingFee: float
    taxAmount: float
    total: float


class StoreLocation(BaseModel):
    id: str
    name: str
    city: str
    country: str
    address: str
    phone: str
    email: str
    hours: str
    services: List[str]
    image: str


class StoreAppointmentRequest(BaseModel):
    storeId: str
    fullName: str = Field(min_length=2, max_length=100)
    email: EmailStr
    preferredDate: str
    service: str
    notes: Optional[str] = None


class StoreAppointmentResponse(BaseModel):
    appointmentId: str
    storeName: str
    preferredDate: str
    service: str
    message: string


class FaqItem(BaseModel):
    id: str
    category: Literal[
        "Orders & Shipping",
        "Returns & Exchanges",
        "Sizing & Care",
        "Payments & Promos",
    ]
    question: str
    answer: str


class NewsletterSubscribeRequest(BaseModel):
    email: EmailStr


class NewsletterSubscribeResponse(BaseModel):
    subscribed: bool
    email: str
    promoCode: str
    message: str


class ContactRequest(BaseModel):
    fullName: str = Field(min_length=2, max_length=100)
    email: EmailStr
    subject: str = Field(min_length=2, max_length=140)
    message: str = Field(min_length=10, max_length=2000)


class ContactResponse(BaseModel):
    ticketId: str
    message: str


class AuthRegisterRequest(BaseModel):
    fullName: str = Field(min_length=2, max_length=100)
    email: EmailStr
    password: str = Field(min_length=6, max_length=128)


class AuthLoginRequest(BaseModel):
    email: EmailStr
    password: str = Field(min_length=1, max_length=128)


class AuthUser(BaseModel):
    id: str
    fullName: str
    email: str
    role: Literal["customer", "vip"]
    createdAt: str


class AuthResponse(BaseModel):
    accessToken: str
    tokenType: Literal["bearer"] = "bearer"
    user: AuthUser


class HomeBootstrapResponse(BaseModel):
    heroSlides: List[HeroSlide]
    quickCategories: List[QuickCategory]
    summerCollection: List[Product]
    topSellingByTab: Dict[ProductTabFilter, List[Product]]
    collectionHighlights: List[CollectionHighlight]
    flashSaleProducts: List[Product]
    featuredReviews: List[Review]
    latestBlogs: List[BlogPost]
    flashSaleEndsAt: str
