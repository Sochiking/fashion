from __future__ import annotations

import hashlib
import hmac
import secrets
from datetime import datetime, timedelta, timezone
from typing import Dict, List, Optional, Tuple

from .schemas import (
    AuthLoginRequest,
    AuthRegisterRequest,
    AuthResponse,
    AuthUser,
    BlogComment,
    BlogCommentInput,
    BlogPost,
    CartItemInput,
    CartLineItem,
    CartSummary,
    CatalogFacets,
    CatalogResponse,
    CategoryFacet,
    CheckoutRequest,
    ContactRequest,
    ContactResponse,
    DressingBundleRequest,
    HomeBootstrapResponse,
    NewsletterSubscribeResponse,
    OrderConfirmation,
    OrderItemSnapshot,
    PriceRangeFacet,
    Product,
    ProductReviewInput,
    ProductTabFilter,
    Review,
    SortOption,
    StoreAppointmentRequest,
    StoreAppointmentResponse,
)
from .store import (
    COLLECTION_HIGHLIGHTS,
    DB,
    FAQS,
    HERO_SLIDES,
    IMAGES,
    OUTFIT_PRESETS,
    QUICK_CATEGORIES,
    STORES,
    get_flash_sale_deadline_iso,
)

FREE_SHIPPING_THRESHOLD = 150.0
STANDARD_SHIPPING_FEE = 12.0
EXPRESS_SHIPPING_FEE = 24.0
TAX_RATE = 0.08

PROMO_CODES: Dict[str, float] = {
    "GLAMICS25": 0.25,
    "SUMMER30": 0.30,
    "FLASH15": 0.15,
    "ATELIER15": 0.15,
}

AUTH_SECRET = "glamics-atelier-fastapi-session-secret"


def _round_money(value: float) -> float:
    return round(value + 1e-9, 2)


def _hash_password(password: str) -> str:
    return hmac.new(AUTH_SECRET.encode("utf-8"), password.encode("utf-8"), hashlib.sha256).hexdigest()


def get_home_bootstrap() -> HomeBootstrapResponse:
    summer = [p for p in DB.products if p.isSummerEdit][:6]
    all_prods = DB.products[:12]
    best_selling = sorted([p for p in DB.products if p.isBestSelling], key=lambda x: x.soldCount, reverse=True)[:12]
    on_selling = sorted([p for p in DB.products if p.discountPercent >= 25], key=lambda x: x.discountPercent, reverse=True)[:12]
    top_rating = sorted(DB.products, key=lambda x: (x.rating, x.reviewCount), reverse=True)[:12]
    flash_sale = [p for p in DB.products if p.isFlashSale][:4]
    if len(flash_sale) < 4:
        flash_sale = DB.products[:4]

    return HomeBootstrapResponse(
        heroSlides=HERO_SLIDES,
        quickCategories=QUICK_CATEGORIES,
        summerCollection=summer,
        topSellingByTab={
            "all": all_prods,
            "best-selling": best_selling,
            "on-selling": on_selling,
            "top-rating": top_rating,
        },
        collectionHighlights=COLLECTION_HIGHLIGHTS,
        flashSaleProducts=flash_sale,
        featuredReviews=DB.reviews[:4],
        latestBlogs=DB.blog_posts[:3],
        flashSaleEndsAt=get_flash_sale_deadline_iso(),
    )


def query_catalog(
    category: Optional[str] = None,
    subcategory: Optional[str] = None,
    tab: Optional[ProductTabFilter] = None,
    q: Optional[str] = None,
    sort: SortOption = "featured",
    min_price: Optional[float] = None,
    max_price: Optional[float] = None,
    size: Optional[str] = None,
    color: Optional[str] = None,
    flash_sale: Optional[bool] = None,
    summer_edit: Optional[bool] = None,
    page: int = 1,
    page_size: int = 12,
) -> CatalogResponse:
    items = list(DB.products)

    if category and category.lower() != "all":
        cat_lower = category.lower()
        items = [p for p in items if p.category.lower() == cat_lower or cat_lower in p.subcategory.lower()]

    if subcategory:
        sub_lower = subcategory.lower()
        items = [p for p in items if sub_lower in p.subcategory.lower()]

    if tab == "best-selling":
        items = [p for p in items if p.isBestSelling]
    elif tab == "on-selling":
        items = [p for p in items if p.discountPercent >= 25]
    elif tab == "top-rating":
        items = [p for p in items if p.rating >= 4.8]

    if flash_sale:
        items = [p for p in items if p.isFlashSale]

    if summer_edit:
        items = [p for p in items if p.isSummerEdit]

    if q and q.strip():
        needle = q.strip().lower()
        items = [
            p
            for p in items
            if needle in p.title.lower()
            or needle in p.subtitle.lower()
            or needle in p.category.lower()
            or needle in p.subcategory.lower()
            or needle in p.description.lower()
        ]

    if min_price is not None:
        items = [p for p in items if p.price >= min_price]
    if max_price is not None:
        items = [p for p in items if p.price <= max_price]

    if size:
        size_upper = size.upper()
        items = [p for p in items if any(s.upper() == size_upper for s in p.sizes)]

    if color:
        color_lower = color.lower()
        items = [p for p in items if any(color_lower in c.name.lower() for c in p.colors)]

    if sort == "price-asc":
        items.sort(key=lambda x: x.price)
    elif sort == "price-desc":
        items.sort(key=lambda x: x.price, reverse=True)
    elif sort == "rating":
        items.sort(key=lambda x: (x.rating, x.reviewCount), reverse=True)
    elif sort == "newest":
        items.sort(key=lambda x: x.id, reverse=True)
    else:
        items.sort(key=lambda x: (not x.isFeatured, -x.soldCount))

    # Build facets across full catalog
    cat_counts: Dict[str, int] = {}
    all_sizes: List[str] = []
    for p in DB.products:
        cat_counts[p.category] = cat_counts.get(p.category, 0) + 1
        for s in p.sizes:
            if s not in all_sizes:
                all_sizes.append(s)

    category_labels = {
        "women": "Women's",
        "men": "Men's",
        "kids": "Children's",
        "jewellery": "Jewellery",
        "hoodies": "Hoodies & Sweaters",
        "bags": "Bags",
        "shoes": "Footwear",
        "accessories": "Accessories",
    }
    facets = CatalogFacets(
        categories=[
            CategoryFacet(key=k, label=category_labels.get(k, k.title()), count=v)
            for k, v in cat_counts.items()
        ],
        sizes=all_sizes,
        priceRange=PriceRangeFacet(
            min=min(p.price for p in DB.products),
            max=max(p.price for p in DB.products),
        ),
    )

    total = len(items)
    total_pages = max(1, (total + page_size - 1) // page_size)
    safe_page = max(1, min(page, total_pages))
    start = (safe_page - 1) * page_size
    paginated = items[start : start + page_size]

    return CatalogResponse(
        items=paginated,
        total=total,
        page=safe_page,
        pageSize=page_size,
        totalPages=total_pages,
        facets=facets,
    )


def get_product_detail(slug: str) -> Optional[Tuple[Product, List[Review], List[Product]]]:
    product = next((p for p in DB.products if p.slug == slug or p.id == slug), None)
    if not product:
        return None
    reviews = [r for r in DB.reviews if r.productId == product.id]
    related = [p for p in DB.products if p.id != product.id and p.category == product.category][:4]
    if len(related) < 4:
        extras = [p for p in DB.products if p.id != product.id and p not in related]
        related.extend(extras[: 4 - len(related)])
    return product, reviews, related


def add_product_review(slug: str, payload: ProductReviewInput) -> Optional[Review]:
    product = next((p for p in DB.products if p.slug == slug or p.id == slug), None)
    if not product:
        return None
    review = Review(
        id=f"rev-{secrets.token_hex(4)}",
        productId=product.id,
        productTitle=product.title,
        authorName=payload.authorName.strip(),
        authorRole=(payload.authorRole or "Verified Buyer").strip(),
        avatar=IMAGES["mustard"],
        rating=payload.rating,
        title=payload.title.strip(),
        comment=payload.comment.strip(),
        verifiedPurchase=True,
        createdAt=datetime.now(timezone.utc).strftime("%Y-%m-%d"),
    )
    DB.reviews.insert(0, review)
    product.reviewCount += 1
    product_reviews = [r.rating for r in DB.reviews if r.productId == product.id]
    if product_reviews:
        product.rating = round(sum(product_reviews) / len(product_reviews), 1)
    return review


def _make_item_key(product_id: str, size: str, color: str) -> str:
    return f"{product_id}::{size}::{color}"


def _parse_item_key(item_key: str) -> Tuple[str, str, str]:
    parts = item_key.split("::")
    if len(parts) != 3:
        return item_key, "M", "Default"
    return parts[0], parts[1], parts[2]


def build_cart_summary(session_id: str, delivery_method: str = "standard") -> CartSummary:
    raw_cart = DB.carts.get(session_id, {})
    wishlist_ids = DB.wishlists.get(session_id, [])
    promo_code = DB.cart_promos.get(session_id)

    line_items: List[CartLineItem] = []
    subtotal = 0.0
    item_count = 0

    for item_key, qty in raw_cart.items():
        if qty <= 0:
            continue
        product_id, size, color = _parse_item_key(item_key)
        product = next((p for p in DB.products if p.id == product_id), None)
        if not product:
            continue
        line_total = _round_money(product.price * qty)
        subtotal = _round_money(subtotal + line_total)
        item_count += qty
        line_items.append(
            CartLineItem(
                itemKey=item_key,
                productId=product.id,
                slug=product.slug,
                title=product.title,
                subtitle=product.subtitle,
                image=product.image,
                unitPrice=product.price,
                originalPrice=product.originalPrice,
                quantity=qty,
                size=size,
                color=color,
                lineTotal=line_total,
            )
        )

    discount_rate = PROMO_CODES.get(promo_code or "", 0.0)
    discount_amount = _round_money(subtotal * discount_rate)
    discounted_subtotal = max(0.0, _round_money(subtotal - discount_amount))

    if item_count == 0:
        shipping_fee = 0.0
    elif delivery_method == "express":
        shipping_fee = EXPRESS_SHIPPING_FEE
    elif discounted_subtotal >= FREE_SHIPPING_THRESHOLD:
        shipping_fee = 0.0
    else:
        shipping_fee = STANDARD_SHIPPING_FEE

    amount_to_free = max(0.0, _round_money(FREE_SHIPPING_THRESHOLD - discounted_subtotal))
    tax_amount = _round_money(discounted_subtotal * TAX_RATE) if item_count > 0 else 0.0
    total = _round_money(discounted_subtotal + shipping_fee + tax_amount)

    return CartSummary(
        items=line_items,
        itemCount=item_count,
        subtotal=subtotal,
        discountCode=promo_code if discount_rate > 0 else None,
        discountAmount=discount_amount,
        shippingFee=shipping_fee,
        freeShippingThreshold=FREE_SHIPPING_THRESHOLD,
        amountToFreeShipping=amount_to_free,
        taxAmount=tax_amount,
        total=total,
        wishlistIds=wishlist_ids,
    )


def add_to_cart(session_id: str, payload: CartItemInput) -> CartSummary:
    product = next((p for p in DB.products if p.id == payload.productId), None)
    if not product:
        raise ValueError("Product not found")
    if not product.inStock:
        raise ValueError("Product is currently out of stock")

    cart = DB.carts.setdefault(session_id, {})
    key = _make_item_key(product.id, payload.size, payload.color)
    current = cart.get(key, 0)
    cart[key] = min(20, current + payload.quantity)
    return build_cart_summary(session_id)


def update_cart_item(session_id: str, item_key: str, quantity: int) -> CartSummary:
    cart = DB.carts.setdefault(session_id, {})
    if quantity <= 0:
        cart.pop(item_key, None)
    elif item_key in cart:
        cart[item_key] = min(20, quantity)
    return build_cart_summary(session_id)


def remove_cart_item(session_id: str, item_key: str) -> CartSummary:
    cart = DB.carts.setdefault(session_id, {})
    cart.pop(item_key, None)
    return build_cart_summary(session_id)


def apply_promo_code(session_id: str, code: str) -> CartSummary:
    normalized = code.strip().upper()
    if normalized not in PROMO_CODES:
        raise ValueError("Invalid promo code. Try GLAMICS25, SUMMER30, or FLASH15.")
    DB.cart_promos[session_id] = normalized
    return build_cart_summary(session_id)


def clear_promo_code(session_id: str) -> CartSummary:
    DB.cart_promos.pop(session_id, None)
    return build_cart_summary(session_id)


def add_outfit_bundle_to_cart(session_id: str, payload: DressingBundleRequest) -> CartSummary:
    cart = DB.carts.setdefault(session_id, {})
    for pid in payload.productIds:
        product = next((p for p in DB.products if p.id == pid), None)
        if not product:
            continue
        chosen_size = (payload.sizes or {}).get(pid) or (product.sizes[0] if product.sizes else "M")
        chosen_color = product.colors[0].name if product.colors else "Default"
        key = _make_item_key(product.id, chosen_size, chosen_color)
        cart[key] = min(20, cart.get(key, 0) + 1)

    if len(payload.productIds) >= 2 and session_id not in DB.cart_promos:
        DB.cart_promos[session_id] = "ATELIER15"

    return build_cart_summary(session_id)


def toggle_wishlist(session_id: str, product_id: str) -> CartSummary:
    product = next((p for p in DB.products if p.id == product_id), None)
    if not product:
        raise ValueError("Product not found")
    wishlist = DB.wishlists.setdefault(session_id, [])
    if product_id in wishlist:
        wishlist.remove(product_id)
    else:
        wishlist.append(product_id)
    return build_cart_summary(session_id)


def process_checkout(session_id: str, payload: CheckoutRequest) -> OrderConfirmation:
    summary = build_cart_summary(session_id, delivery_method=payload.deliveryMethod)
    if not summary.items:
        raise ValueError("Your shopping bag is empty")

    if payload.deliveryMethod == "cod" and summary.total > 500:
        raise ValueError("Cash on Delivery is available on orders up to $500.00")

    order_num = f"GLM-{secrets.token_hex(3).upper()}"
    now = datetime.now(timezone.utc)
    est_days = 2 if payload.deliveryMethod == "express" else 5
    est_delivery = (now + timedelta(days=est_days)).strftime("%B %d, %Y")

    confirmation = OrderConfirmation(
        orderNumber=order_num,
        status="Confirmed — Preparing Atelier Dispatch",
        createdAt=now.isoformat(),
        deliveryMethod=payload.deliveryMethod,
        paymentMethod=payload.paymentMethod,
        estimatedDelivery=est_delivery,
        shippingAddress=payload.shippingAddress,
        items=[
            OrderItemSnapshot(
                productId=item.productId,
                title=item.title,
                image=item.image,
                size=item.size,
                color=item.color,
                quantity=item.quantity,
                unitPrice=item.unitPrice,
                lineTotal=item.lineTotal,
            )
            for item in summary.items
        ],
        subtotal=summary.subtotal,
        discountAmount=summary.discountAmount,
        shippingFee=summary.shippingFee,
        taxAmount=summary.taxAmount,
        total=summary.total,
    )

    DB.orders.setdefault(session_id, []).insert(0, confirmation)
    DB.carts[session_id] = {}
    DB.cart_promos.pop(session_id, None)
    return confirmation


def register_user(payload: AuthRegisterRequest) -> AuthResponse:
    email_key = payload.email.lower().strip()
    if email_key in DB.users_by_email:
        raise ValueError("An account with this email already exists")

    user = AuthUser(
        id=f"usr-{secrets.token_hex(4)}",
        fullName=payload.fullName.strip(),
        email=email_key,
        role="customer",
        createdAt=datetime.now(timezone.utc).isoformat(),
    )
    DB.users_by_email[email_key] = {
        "user": user,
        "passwordHash": _hash_password(payload.password),
    }
    token = f"glm_tok_{secrets.token_urlsafe(24)}"
    DB.sessions_by_token[token] = email_key
    return AuthResponse(accessToken=token, tokenType="bearer", user=user)


def login_user(payload: AuthLoginRequest) -> AuthResponse:
    email_key = payload.email.lower().strip()
    record = DB.users_by_email.get(email_key)
    if not record or not hmac.compare_digest(record["passwordHash"], _hash_password(payload.password)):
        raise ValueError("Invalid email or password")

    token = f"glm_tok_{secrets.token_urlsafe(24)}"
    DB.sessions_by_token[token] = email_key
    return AuthResponse(accessToken=token, tokenType="bearer", user=record["user"])


def get_user_by_token(token: Optional[str]) -> Optional[AuthUser]:
    if not token:
        return None
    clean_token = token.replace("Bearer ", "").strip()
    email_key = DB.sessions_by_token.get(clean_token)
    if not email_key:
        return None
    record = DB.users_by_email.get(email_key)
    return record["user"] if record else None


def subscribe_newsletter(email: str) -> NewsletterSubscribeResponse:
    normalized = email.lower().strip()
    DB.newsletter_emails.add(normalized)
    return NewsletterSubscribeResponse(
        subscribed=True,
        email=normalized,
        promoCode="GLAMICS25",
        message="Welcome to Glamics Atelier! Use code GLAMICS25 for 25% off your first order.",
    )


def submit_contact(payload: ContactRequest) -> ContactResponse:
    ticket_id = f"TKT-{secrets.token_hex(3).upper()}"
    DB.contact_tickets.append(
        {
            "ticketId": ticket_id,
            "fullName": payload.fullName,
            "email": payload.email,
            "subject": payload.subject,
            "message": payload.message,
            "createdAt": datetime.now(timezone.utc).isoformat(),
        }
    )
    return ContactResponse(
        ticketId=ticket_id,
        message="Your concierge request has been received. Our team responds within 4 business hours.",
    )


def book_store_appointment(payload: StoreAppointmentRequest) -> StoreAppointmentResponse:
    store = next((s for s in STORES if s.id == payload.storeId), None)
    if not store:
        raise ValueError("Store location not found")
    appt_id = f"APT-{secrets.token_hex(3).upper()}"
    DB.appointments.append(
        {
            "appointmentId": appt_id,
            "storeId": store.id,
            "fullName": payload.fullName,
            "email": payload.email,
            "preferredDate": payload.preferredDate,
            "service": payload.service,
        }
    )
    return StoreAppointmentResponse(
        appointmentId=appt_id,
        storeName=store.name,
        preferredDate=payload.preferredDate,
        service=payload.service,
        message=f"Confirmed {payload.service} at {store.name} for {payload.preferredDate}.",
    )


def add_blog_comment(slug: str, payload: BlogCommentInput) -> Optional[BlogPost]:
    post = next((b for b in DB.blog_posts if b.slug == slug or b.id == slug), None)
    if not post:
        return None
    post.comments.append(
        BlogComment(
            id=f"bc-{secrets.token_hex(3)}",
            authorName=payload.authorName.strip(),
            comment=payload.comment.strip(),
            createdAt=datetime.now(timezone.utc).strftime("%Y-%m-%d"),
        )
    )
    return post
