module.exports=["[project]/src/app/api/v1/[...path]/route.ts [app-route] (ecmascript)",((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "DELETE",
    ()=>DELETE,
    "GET",
    ()=>GET,
    "PATCH",
    ()=>PATCH,
    "POST",
    ()=>POST
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/server.js [app-route] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$server$2d$engine$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/lib/server-engine.ts [app-route] (ecmascript)");
;
;
const FASTAPI_URL = process.env.FASTAPI_URL?.replace(/\/$/, "");
async function tryProxyToFastAPI(request, pathSegments, rawBody) {
    if (!FASTAPI_URL) return null;
    const targetUrl = `${FASTAPI_URL}/api/v1/${pathSegments.join("/")}${request.nextUrl.search}`;
    const headers = new Headers();
    const contentType = request.headers.get("content-type");
    if (contentType) headers.set("content-type", contentType);
    const sessionId = request.headers.get("x-session-id");
    if (sessionId) headers.set("x-session-id", sessionId);
    const auth = request.headers.get("authorization");
    if (auth) headers.set("authorization", auth);
    try {
        const controller = new AbortController();
        const timer = setTimeout(()=>controller.abort(), 1500);
        const upstream = await fetch(targetUrl, {
            method: request.method,
            headers,
            body: request.method === "GET" || request.method === "HEAD" ? undefined : rawBody,
            signal: controller.signal
        });
        clearTimeout(timer);
        const text = await upstream.text();
        return new __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"](text, {
            status: upstream.status,
            headers: {
                "content-type": upstream.headers.get("content-type") ?? "application/json",
                "x-backend-provider": "python-fastapi"
            }
        });
    } catch  {
        return null;
    }
}
async function handleRequest(request, context) {
    const { path } = await context.params;
    const rawBody = request.method === "GET" || request.method === "HEAD" ? undefined : await request.text();
    const proxied = await tryProxyToFastAPI(request, path, rawBody);
    if (proxied) return proxied;
    const sessionId = request.headers.get("x-session-id") || "guest-session";
    const authHeader = request.headers.get("authorization");
    const route = path.join("/");
    const search = request.nextUrl.searchParams;
    const parseJson = ()=>{
        if (!rawBody) throw new Error("Missing JSON body");
        return JSON.parse(rawBody);
    };
    try {
        if (request.method === "GET" && route === "health") {
            return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
                status: "ok",
                service: "glamics-nextjs-engine"
            });
        }
        if (request.method === "GET" && route === "home") {
            return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$server$2d$engine$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["serverEngine"].getHomeBootstrap());
        }
        if (request.method === "GET" && route === "products") {
            const result = __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$server$2d$engine$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["serverEngine"].queryCatalog({
                category: search.get("category") ?? undefined,
                subcategory: search.get("subcategory") ?? undefined,
                tab: search.get("tab") ?? undefined,
                q: search.get("q") ?? undefined,
                sort: search.get("sort") ?? "featured",
                minPrice: search.get("minPrice") ? Number(search.get("minPrice")) : undefined,
                maxPrice: search.get("maxPrice") ? Number(search.get("maxPrice")) : undefined,
                size: search.get("size") ?? undefined,
                color: search.get("color") ?? undefined,
                flashSale: search.get("flashSale") === "true",
                summerEdit: search.get("summerEdit") === "true",
                page: search.get("page") ? Number(search.get("page")) : 1,
                pageSize: search.get("pageSize") ? Number(search.get("pageSize")) : 12
            });
            return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json(result);
        }
        if (request.method === "GET" && path[0] === "products" && path.length === 2) {
            const detail = __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$server$2d$engine$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["serverEngine"].getProductDetail(decodeURIComponent(path[1]));
            if (!detail) return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
                detail: "Product not found"
            }, {
                status: 404
            });
            return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json(detail);
        }
        if (request.method === "POST" && path[0] === "products" && path[2] === "reviews") {
            const review = __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$server$2d$engine$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["serverEngine"].addProductReview(decodeURIComponent(path[1]), parseJson());
            if (!review) return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
                detail: "Product not found"
            }, {
                status: 404
            });
            return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json(review, {
                status: 201
            });
        }
        if (request.method === "GET" && route === "outfits") {
            return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$server$2d$engine$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["serverEngine"].getOutfitPresets());
        }
        if (request.method === "GET" && route === "cart") {
            return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$server$2d$engine$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["serverEngine"].buildCartSummary(sessionId));
        }
        if (request.method === "POST" && route === "cart/items") {
            return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$server$2d$engine$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["serverEngine"].addToCart(sessionId, parseJson()));
        }
        if (request.method === "PATCH" && path[0] === "cart" && path[1] === "items" && path[2]) {
            const body = parseJson();
            return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$server$2d$engine$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["serverEngine"].updateCartItem(sessionId, decodeURIComponent(path[2]), body.quantity));
        }
        if (request.method === "DELETE" && path[0] === "cart" && path[1] === "items" && path[2]) {
            return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$server$2d$engine$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["serverEngine"].removeCartItem(sessionId, decodeURIComponent(path[2])));
        }
        if (request.method === "POST" && route === "cart/promo") {
            const body = parseJson();
            return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$server$2d$engine$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["serverEngine"].applyPromo(sessionId, body.code));
        }
        if (request.method === "DELETE" && route === "cart/promo") {
            return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$server$2d$engine$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["serverEngine"].clearPromo(sessionId));
        }
        if (request.method === "POST" && route === "cart/bundle") {
            return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$server$2d$engine$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["serverEngine"].addBundleToCart(sessionId, parseJson()));
        }
        if (request.method === "POST" && path[0] === "wishlist" && path[1]) {
            return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$server$2d$engine$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["serverEngine"].toggleWishlist(sessionId, decodeURIComponent(path[1])));
        }
        if (request.method === "POST" && route === "checkout") {
            return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$server$2d$engine$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["serverEngine"].processCheckout(sessionId, parseJson()), {
                status: 201
            });
        }
        if (request.method === "GET" && route === "orders") {
            return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$server$2d$engine$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["serverEngine"].listOrders(sessionId));
        }
        if (request.method === "POST" && route === "auth/register") {
            return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$server$2d$engine$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["serverEngine"].registerUser(parseJson()), {
                status: 201
            });
        }
        if (request.method === "POST" && route === "auth/login") {
            try {
                return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$server$2d$engine$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["serverEngine"].loginUser(parseJson()));
            } catch (err) {
                return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
                    detail: err instanceof Error ? err.message : "Unauthorized"
                }, {
                    status: 401
                });
            }
        }
        if (request.method === "GET" && route === "auth/me") {
            const user = __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$server$2d$engine$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["serverEngine"].getUserByToken(authHeader);
            if (!user) return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
                detail: "Not authenticated"
            }, {
                status: 401
            });
            return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json(user);
        }
        if (request.method === "GET" && route === "blogs") {
            return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$server$2d$engine$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["serverEngine"].listBlogs(search.get("category") ?? undefined));
        }
        if (request.method === "GET" && path[0] === "blogs" && path.length === 2) {
            const post = __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$server$2d$engine$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["serverEngine"].getBlog(decodeURIComponent(path[1]));
            if (!post) return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
                detail: "Article not found"
            }, {
                status: 404
            });
            return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json(post);
        }
        if (request.method === "POST" && path[0] === "blogs" && path[2] === "comments") {
            const updated = __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$server$2d$engine$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["serverEngine"].addBlogComment(decodeURIComponent(path[1]), parseJson());
            if (!updated) return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
                detail: "Article not found"
            }, {
                status: 404
            });
            return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json(updated, {
                status: 201
            });
        }
        if (request.method === "GET" && route === "reviews") {
            const ratingParam = search.get("rating");
            return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$server$2d$engine$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["serverEngine"].listReviews(ratingParam ? Number(ratingParam) : undefined));
        }
        if (request.method === "GET" && route === "stores") {
            return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$server$2d$engine$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["serverEngine"].listStores(search.get("city") ?? undefined));
        }
        if (request.method === "POST" && route === "stores/appointments") {
            return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$server$2d$engine$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["serverEngine"].bookAppointment(parseJson()), {
                status: 201
            });
        }
        if (request.method === "GET" && route === "faqs") {
            return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$server$2d$engine$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["serverEngine"].listFaqs(search.get("category") ?? undefined));
        }
        if (request.method === "POST" && route === "newsletter") {
            const body = parseJson();
            return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$server$2d$engine$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["serverEngine"].subscribeNewsletter(body.email), {
                status: 201
            });
        }
        if (request.method === "POST" && route === "contact") {
            return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$server$2d$engine$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["serverEngine"].submitContact(parseJson()), {
                status: 201
            });
        }
        return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
            detail: `Endpoint /api/v1/${route} not found`
        }, {
            status: 404
        });
    } catch (err) {
        const message = err instanceof Error ? err.message : "Bad request";
        return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
            detail: message
        }, {
            status: 400
        });
    }
}
const GET = handleRequest;
const POST = handleRequest;
const PATCH = handleRequest;
const DELETE = handleRequest;
}),"[project]/src/lib/server-engine.ts [app-route] (ecmascript)",((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "serverEngine",
    ()=>serverEngine
]);
var __TURBOPACK__imported__module__$5b$externals$5d2f$node$3a$crypto__$5b$external$5d$__$28$node$3a$crypto$2c$__cjs$29$__ = __turbopack_context__.i("[externals]/node:crypto [external] (node:crypto, cjs)");
;
const IMAGES = {
    mustard: "/images/hero-fashion-mustard.jpg",
    summer_hats: "/images/hero-summer-hats.jpg",
    pink_sunglasses: "/images/promo-pink-sunglasses.jpg",
    white_cardigan: "/images/product-white-cardigan.jpg",
    mens_linen: "/images/product-mens-linen.jpg",
    rack_lookbook: "/images/editorial-rack-lookbook.jpg",
    white_sweatshirt: "/images/product-white-sweatshirt.jpg",
    black_knit: "/images/product-black-knit.jpg",
    white_hoodie: "/images/promo-white-hoodie.jpg",
    kids_duo: "/images/collection-kids-duo.jpg",
    blog_pink: "/images/blog-pink-dress.jpg",
    blog_couple: "/images/blog-couple-resort.jpg"
};
const HERO_SLIDES = [
    {
        id: "slide-summer-evenings",
        kicker: "Perfect for Summer Evenings",
        headline: "Casual and Stylish for All Seasons",
        startingPrice: "$129",
        ctaLabel: "SHOP NOW",
        href: "/shop?category=women",
        image: IMAGES.mustard,
        secondaryImage: IMAGES.summer_hats
    },
    {
        id: "slide-atelier-linen",
        kicker: "Mediterranean Linen Capsule",
        headline: "Tailored Layers for Warm Afternoons",
        startingPrice: "$98",
        ctaLabel: "EXPLORE EDIT",
        href: "/shop?category=men",
        image: IMAGES.mens_linen,
        secondaryImage: IMAGES.white_cardigan
    },
    {
        id: "slide-rose-edition",
        kicker: "Limited Weekend Release",
        headline: "Bold Silhouettes & Resort Essentials",
        startingPrice: "$89",
        ctaLabel: "VIEW COLLECTION",
        href: "/shop?filter=flash-sale",
        image: IMAGES.pink_sunglasses,
        secondaryImage: IMAGES.rack_lookbook
    }
];
const QUICK_CATEGORIES = [
    {
        id: "cat-men",
        label: "Men",
        slug: "men",
        itemCount: 48,
        image: IMAGES.white_sweatshirt
    },
    {
        id: "cat-kids",
        label: "Kids",
        slug: "kids",
        itemCount: 24,
        image: IMAGES.kids_duo
    },
    {
        id: "cat-pants",
        label: "Pants",
        slug: "women",
        itemCount: 32,
        image: IMAGES.black_knit
    },
    {
        id: "cat-outerwear",
        label: "Outerwear",
        slug: "hoodies",
        itemCount: 19,
        image: IMAGES.white_hoodie
    },
    {
        id: "cat-women",
        label: "Women",
        slug: "women",
        itemCount: 64,
        image: IMAGES.blog_pink
    },
    {
        id: "cat-jeans",
        label: "Jeans",
        slug: "women",
        itemCount: 27,
        image: IMAGES.white_cardigan
    },
    {
        id: "cat-sweater",
        label: "Sweater",
        slug: "hoodies",
        itemCount: 21,
        image: IMAGES.mustard
    },
    {
        id: "cat-shoe",
        label: "Shoes",
        slug: "shoes",
        itemCount: 18,
        image: IMAGES.mens_linen
    }
];
const COLLECTION_HIGHLIGHTS = [
    {
        id: "col-women",
        title: "WOMEN'S COLLECTION",
        eyebrow: "TRENDING PRODUCTS",
        subtitle: "Up to 25% off Dresses & Tailoring",
        ctaLabel: "COLLECTION",
        href: "/shop?category=women",
        image: IMAGES.pink_sunglasses,
        accentTone: "rose"
    },
    {
        id: "col-men",
        title: "MEN'S COLLECTION",
        eyebrow: "SEASONAL EDIT",
        subtitle: "Up to 25% off Linen & Overshirts",
        ctaLabel: "COLLECTION",
        href: "/shop?category=men",
        image: IMAGES.mens_linen,
        accentTone: "amber"
    },
    {
        id: "col-kids",
        title: "KID'S COLLECTION",
        eyebrow: "NEW ARRIVALS",
        subtitle: "Up to 25% off Cotton Sets",
        ctaLabel: "COLLECTION",
        href: "/shop?category=kids",
        image: IMAGES.kids_duo,
        accentTone: "sky"
    }
];
const INITIAL_PRODUCTS = [
    {
        id: "prod-01",
        slug: "merino-cable-mustard-knit",
        title: "Merino Cable Knit Sweater",
        subtitle: "WOMEN'S KNITWEAR",
        category: "women",
        subcategory: "Clothing",
        price: 98.0,
        originalPrice: 140.0,
        discountPercent: 30,
        rating: 4.9,
        reviewCount: 142,
        soldCount: 380,
        inStock: true,
        stockCount: 28,
        isFlashSale: true,
        isBestSelling: true,
        isSummerEdit: true,
        isFeatured: true,
        image: IMAGES.mustard,
        gallery: [
            IMAGES.mustard,
            IMAGES.summer_hats,
            IMAGES.rack_lookbook
        ],
        sizes: [
            "XS",
            "S",
            "M",
            "L",
            "XL"
        ],
        colors: [
            {
                name: "Ochre Gold",
                hex: "#C9922B"
            },
            {
                name: "Ivory",
                hex: "#F5F3EE"
            },
            {
                name: "Burgundy",
                hex: "#6B1D2F"
            }
        ],
        description: "Hand-loomed from extra-fine Australian merino wool with dimensional fisherman cabling and ribbed cuffs designed for transitional evenings.",
        fabricAndCare: [
            "100% Extra-Fine Merino Wool",
            "Hand wash cold or dry clean",
            "Reshape and dry flat"
        ],
        sku: "GLM-WMN-001"
    },
    {
        id: "prod-02",
        slug: "ivory-boucle-button-cardigan",
        title: "Ivory Boucle Knit Cardigan",
        subtitle: "SUMMER EDIT",
        category: "women",
        subcategory: "Clothing",
        price: 99.0,
        originalPrice: 142.0,
        discountPercent: 30,
        rating: 4.8,
        reviewCount: 96,
        soldCount: 310,
        inStock: true,
        stockCount: 34,
        isFlashSale: true,
        isBestSelling: true,
        isSummerEdit: true,
        isFeatured: true,
        image: IMAGES.white_cardigan,
        gallery: [
            IMAGES.white_cardigan,
            IMAGES.mustard
        ],
        sizes: [
            "XS",
            "S",
            "M",
            "L"
        ],
        colors: [
            {
                name: "Chalk White",
                hex: "#F3F2EE"
            },
            {
                name: "Soft Oat",
                hex: "#DFD6C7"
            }
        ],
        description: "Relaxed cable-panel cardigan crafted from breathable organic cotton yarns with tonal corozo nut buttons.",
        fabricAndCare: [
            "85% Organic Cotton, 15% Cashmere",
            "Machine wash gentle cycle",
            "Do not tumble dry"
        ],
        sku: "GLM-WMN-002"
    },
    {
        id: "prod-03",
        slug: "atelier-sand-linen-overshirt",
        title: "Atelier Sand Linen Overshirt",
        subtitle: "MEN'S TAILORING",
        category: "men",
        subcategory: "Clothing",
        price: 99.0,
        originalPrice: 139.0,
        discountPercent: 29,
        rating: 4.9,
        reviewCount: 118,
        soldCount: 420,
        inStock: true,
        stockCount: 40,
        isFlashSale: true,
        isBestSelling: true,
        isSummerEdit: true,
        isFeatured: true,
        image: IMAGES.white_sweatshirt,
        gallery: [
            IMAGES.white_sweatshirt,
            IMAGES.mens_linen
        ],
        sizes: [
            "S",
            "M",
            "L",
            "XL",
            "XXL"
        ],
        colors: [
            {
                name: "Warm Sand",
                hex: "#D4C5AF"
            },
            {
                name: "Midnight Navy",
                hex: "#1F2937"
            }
        ],
        description: "Woven from crisp Normandy flax linen with twin chest patch pockets, mother-of-pearl buttons, and an effortless structured drape.",
        fabricAndCare: [
            "100% European Flax Linen",
            "Machine wash cold",
            "Steam while damp"
        ],
        sku: "GLM-MEN-003"
    },
    {
        id: "prod-04",
        slug: "riviera-ochre-linen-blouse",
        title: "Riviera Ochre Linen Blouse",
        subtitle: "RESORT WEAR",
        category: "women",
        subcategory: "Clothing",
        price: 89.0,
        originalPrice: 128.0,
        discountPercent: 30,
        rating: 4.7,
        reviewCount: 84,
        soldCount: 265,
        inStock: true,
        stockCount: 22,
        isFlashSale: false,
        isBestSelling: true,
        isSummerEdit: true,
        isFeatured: true,
        image: IMAGES.summer_hats,
        gallery: [
            IMAGES.summer_hats,
            IMAGES.mustard
        ],
        sizes: [
            "XS",
            "S",
            "M",
            "L"
        ],
        colors: [
            {
                name: "Saffron",
                hex: "#C89328"
            },
            {
                name: "Ecru",
                hex: "#F6F3EB"
            }
        ],
        description: "Airy button-down resort shirt tailored from washed Belgian linen for sun-drenched coastal walks and city afternoons.",
        fabricAndCare: [
            "100% Belgian Linen",
            "Gentle cold wash",
            "Line dry in shade"
        ],
        sku: "GLM-WMN-004"
    },
    {
        id: "prod-05",
        slug: "blush-tailored-atelier-blazer",
        title: "Blush Tailored Atelier Blazer",
        subtitle: "WOMEN'S SUITING",
        category: "women",
        subcategory: "Clothing",
        price: 149.0,
        originalPrice: 210.0,
        discountPercent: 29,
        rating: 5.0,
        reviewCount: 164,
        soldCount: 495,
        inStock: true,
        stockCount: 16,
        isFlashSale: true,
        isBestSelling: true,
        isSummerEdit: true,
        isFeatured: true,
        image: IMAGES.black_knit,
        gallery: [
            IMAGES.black_knit,
            IMAGES.pink_sunglasses
        ],
        sizes: [
            "XS",
            "S",
            "M",
            "L",
            "XL"
        ],
        colors: [
            {
                name: "Rose Quartz",
                hex: "#E8B4B8"
            },
            {
                name: "Noir",
                hex: "#18181B"
            }
        ],
        description: "Single-breasted structured wool-blend blazer finished with brushed brass crest buttons and silk-twill lining.",
        fabricAndCare: [
            "78% Virgin Wool, 22% Silk",
            "Dry clean only",
            "Store on shaped hanger"
        ],
        sku: "GLM-WMN-005"
    },
    {
        id: "prod-06",
        slug: "solstice-silk-midi-dress",
        title: "Solstice Silk Wrap Midi Dress",
        subtitle: "EVENING EDIT",
        category: "women",
        subcategory: "Clothing",
        price: 129.0,
        originalPrice: 175.0,
        discountPercent: 26,
        rating: 4.8,
        reviewCount: 73,
        soldCount: 198,
        inStock: true,
        stockCount: 19,
        isFlashSale: false,
        isBestSelling: true,
        isSummerEdit: true,
        isFeatured: true,
        image: IMAGES.blog_pink,
        gallery: [
            IMAGES.blog_pink,
            IMAGES.rack_lookbook
        ],
        sizes: [
            "XS",
            "S",
            "M",
            "L"
        ],
        colors: [
            {
                name: "Terracotta Floral",
                hex: "#B8533A"
            },
            {
                name: "Champagne",
                hex: "#E6D5C3"
            }
        ],
        description: "Fluid bias-cut mulberry silk dress from our sunlit atelier capsule with adjustable waist ties and French seams.",
        fabricAndCare: [
            "100% 19-Momme Mulberry Silk",
            "Hand wash cold with silk detergent",
            "Cool iron inside out"
        ],
        sku: "GLM-WMN-006"
    },
    {
        id: "prod-07",
        slug: "heavyweight-fleece-atelier-hoodie",
        title: "Heavyweight Fleece Atelier Hoodie",
        subtitle: "SIGNATURE HOODIES",
        category: "hoodies",
        subcategory: "Activewear",
        price: 84.0,
        originalPrice: 120.0,
        discountPercent: 30,
        rating: 4.9,
        reviewCount: 211,
        soldCount: 640,
        inStock: true,
        stockCount: 52,
        isFlashSale: true,
        isBestSelling: true,
        isSummerEdit: false,
        isFeatured: true,
        image: IMAGES.white_hoodie,
        gallery: [
            IMAGES.white_hoodie,
            IMAGES.white_cardigan
        ],
        sizes: [
            "XS",
            "S",
            "M",
            "L",
            "XL",
            "XXL"
        ],
        colors: [
            {
                name: "Alabaster",
                hex: "#F2F1EC"
            },
            {
                name: "Charcoal",
                hex: "#27272A"
            },
            {
                name: "Rosewood",
                hex: "#E11D48"
            }
        ],
        description: "480gsm combed organic cotton loopback fleece hoodie featuring a double-lined hood and dropped architectural shoulders.",
        fabricAndCare: [
            "100% Organic Cotton 480gsm",
            "Machine wash cold inside out",
            "Tumble dry low"
        ],
        sku: "GLM-HUD-007"
    },
    {
        id: "prod-08",
        slug: "structured-saffiano-leather-tote",
        title: "Structured Saddle Leather Tote",
        subtitle: "FASHION BAG",
        category: "bags",
        subcategory: "Bags & Accessories",
        price: 158.0,
        originalPrice: 220.0,
        discountPercent: 28,
        rating: 4.9,
        reviewCount: 88,
        soldCount: 230,
        inStock: true,
        stockCount: 14,
        isFlashSale: false,
        isBestSelling: true,
        isSummerEdit: true,
        isFeatured: true,
        image: IMAGES.mustard,
        gallery: [
            IMAGES.mustard,
            IMAGES.summer_hats
        ],
        sizes: [
            "One Size"
        ],
        colors: [
            {
                name: "Cognac Tan",
                hex: "#B46835"
            },
            {
                name: "Espresso",
                hex: "#3F2A1D"
            }
        ],
        description: "Vegetable-tanned Italian calfskin top-handle bag with suede-lined interior compartments and detachable crossbody strap.",
        fabricAndCare: [
            "100% Full-Grain Italian Leather",
            "Wipe with soft dry cloth",
            "Store in included dust bag"
        ],
        sku: "GLM-BAG-008"
    },
    {
        id: "prod-09",
        slug: "rose-tint-retro-sunglasses",
        title: "Rose Tint Acetate Sunglasses",
        subtitle: "EYEWEAR ACCESSORY",
        category: "accessories",
        subcategory: "Accessories",
        price: 68.0,
        originalPrice: 95.0,
        discountPercent: 28,
        rating: 4.8,
        reviewCount: 65,
        soldCount: 185,
        inStock: true,
        stockCount: 37,
        isFlashSale: false,
        isBestSelling: false,
        isSummerEdit: true,
        isFeatured: false,
        image: IMAGES.pink_sunglasses,
        gallery: [
            IMAGES.pink_sunglasses,
            IMAGES.summer_hats
        ],
        sizes: [
            "One Size"
        ],
        colors: [
            {
                name: "Rose Gold",
                hex: "#E95D75"
            },
            {
                name: "Tortoise",
                hex: "#6B4423"
            }
        ],
        description: "Hand-finished Mazzucchelli bio-acetate frames fitted with UV400 tinted nylon lenses and five-barrel hinges.",
        fabricAndCare: [
            "Italian Bio-Acetate",
            "Clean with microfiber cloth",
            "Hard leather case included"
        ],
        sku: "GLM-ACC-009"
    },
    {
        id: "prod-10",
        slug: "kids-organic-knit-cardigan-set",
        title: "Kids Organic Knit Cardigan Set",
        subtitle: "CHILDREN'S EDIT",
        category: "kids",
        subcategory: "Clothing",
        price: 54.0,
        originalPrice: 72.0,
        discountPercent: 25,
        rating: 4.9,
        reviewCount: 53,
        soldCount: 174,
        inStock: true,
        stockCount: 31,
        isFlashSale: false,
        isBestSelling: true,
        isSummerEdit: true,
        isFeatured: false,
        image: IMAGES.kids_duo,
        gallery: [
            IMAGES.kids_duo
        ],
        sizes: [
            "2Y",
            "4Y",
            "6Y",
            "8Y",
            "10Y"
        ],
        colors: [
            {
                name: "Cream Cloud",
                hex: "#F4F1EA"
            },
            {
                name: "Sky Blue",
                hex: "#93C5FD"
            }
        ],
        description: "Ultra-soft GOTS-certified organic cotton knit cardigan and relaxed pant set designed for sensitive skin and playful movement.",
        fabricAndCare: [
            "100% GOTS Organic Cotton",
            "Machine wash warm gentle",
            "Tumble dry low"
        ],
        sku: "GLM-KID-010"
    },
    {
        id: "prod-11",
        slug: "minimalist-court-leather-sneaker",
        title: "Minimalist Court Leather Sneaker",
        subtitle: "FOOTWEAR",
        category: "shoes",
        subcategory: "Footwear",
        price: 118.0,
        originalPrice: 155.0,
        discountPercent: 24,
        rating: 4.8,
        reviewCount: 109,
        soldCount: 295,
        inStock: true,
        stockCount: 26,
        isFlashSale: false,
        isBestSelling: true,
        isSummerEdit: false,
        isFeatured: true,
        image: IMAGES.mens_linen,
        gallery: [
            IMAGES.mens_linen,
            IMAGES.white_cardigan
        ],
        sizes: [
            "38",
            "39",
            "40",
            "41",
            "42",
            "43",
            "44"
        ],
        colors: [
            {
                name: "Chalk / Gum",
                hex: "#F5F5F4"
            },
            {
                name: "Obsidian",
                hex: "#18181B"
            }
        ],
        description: "Hand-stitched calfskin low-top sneaker set on a natural crepe-gum Margom cup sole with cushioned leather footbed.",
        fabricAndCare: [
            "Full-grain calfskin upper",
            "Condition leather twice yearly",
            "Spot clean sole with damp cloth"
        ],
        sku: "GLM-SHO-011"
    },
    {
        id: "prod-12",
        slug: "vermeil-pearl-pendant-chain",
        title: "18k Vermeil Medallion Pendant",
        subtitle: "JEWELLERY ATELIER",
        category: "jewellery",
        subcategory: "Chains & Pendants",
        price: 76.0,
        originalPrice: 108.0,
        discountPercent: 30,
        rating: 4.9,
        reviewCount: 92,
        soldCount: 260,
        inStock: true,
        stockCount: 44,
        isFlashSale: true,
        isBestSelling: false,
        isSummerEdit: true,
        isFeatured: true,
        image: IMAGES.summer_hats,
        gallery: [
            IMAGES.summer_hats,
            IMAGES.pink_sunglasses
        ],
        sizes: [
            "16 in",
            "18 in",
            "20 in"
        ],
        colors: [
            {
                name: "18k Gold Vermeil",
                hex: "#D4AF37"
            },
            {
                name: "Sterling Silver",
                hex: "#CBD5E1"
            }
        ],
        description: "Recycled 925 sterling silver plated in thick 2.5-micron 18k gold vermeil featuring a hand-engraved sunburst medallion.",
        fabricAndCare: [
            "18k Gold Vermeil over 925 Silver",
            "Remove before swimming",
            "Polish gently with soft cloth"
        ],
        sku: "GLM-JWL-012"
    },
    {
        id: "prod-13",
        slug: "mens-tailored-navy-linen-trouser",
        title: "Tailored Navy Linen Trouser",
        subtitle: "MEN'S BOTTOMS",
        category: "men",
        subcategory: "Clothing",
        price: 104.0,
        originalPrice: 138.0,
        discountPercent: 25,
        rating: 4.7,
        reviewCount: 61,
        soldCount: 164,
        inStock: true,
        stockCount: 25,
        isFlashSale: false,
        isBestSelling: false,
        isSummerEdit: true,
        isFeatured: false,
        image: IMAGES.mens_linen,
        gallery: [
            IMAGES.mens_linen
        ],
        sizes: [
            "30",
            "32",
            "34",
            "36"
        ],
        colors: [
            {
                name: "Deep Navy",
                hex: "#1E293B"
            },
            {
                name: "Stone",
                hex: "#D6D3D1"
            }
        ],
        description: "Relaxed tapered pleated trouser in breathable linen-cotton twill with side waist adjusters and horn buttons.",
        fabricAndCare: [
            "65% Linen, 35% Combed Cotton",
            "Dry clean or cold wash",
            "Medium steam"
        ],
        sku: "GLM-MEN-013"
    },
    {
        id: "prod-14",
        slug: "woven-panama-sun-hat",
        title: "Handwoven Riviera Sun Hat",
        subtitle: "SUMMER ACCESSORIES",
        category: "accessories",
        subcategory: "Accessories",
        price: 62.0,
        originalPrice: 85.0,
        discountPercent: 27,
        rating: 4.8,
        reviewCount: 77,
        soldCount: 210,
        inStock: true,
        stockCount: 33,
        isFlashSale: false,
        isBestSelling: true,
        isSummerEdit: true,
        isFeatured: false,
        image: IMAGES.summer_hats,
        gallery: [
            IMAGES.summer_hats
        ],
        sizes: [
            "S/M",
            "M/L"
        ],
        colors: [
            {
                name: "Natural Straw",
                hex: "#DECBA4"
            },
            {
                name: "Ivory Ribbon",
                hex: "#F5F5F0"
            }
        ],
        description: "Handwoven toquilla palm straw hat with UPF 50+ sun protection and grosgrain interior sweatband.",
        fabricAndCare: [
            "100% Toquilla Straw",
            "Spot clean with damp sponge",
            "Store flat out of direct heat"
        ],
        sku: "GLM-ACC-014"
    },
    {
        id: "prod-15",
        slug: "cropped-zip-atelier-hoodie",
        title: "Relaxed Zip Atelier Hoodie",
        subtitle: "SIGNATURE HOODIES",
        category: "hoodies",
        subcategory: "Clothing",
        price: 92.0,
        originalPrice: 130.0,
        discountPercent: 29,
        rating: 4.9,
        reviewCount: 129,
        soldCount: 348,
        inStock: true,
        stockCount: 30,
        isFlashSale: true,
        isBestSelling: true,
        isSummerEdit: false,
        isFeatured: true,
        image: IMAGES.white_cardigan,
        gallery: [
            IMAGES.white_cardigan,
            IMAGES.rack_lookbook
        ],
        sizes: [
            "XS",
            "S",
            "M",
            "L",
            "XL"
        ],
        colors: [
            {
                name: "Cream",
                hex: "#F3F0E6"
            },
            {
                name: "Sage",
                hex: "#94A38B"
            }
        ],
        description: "Brushed heavyweight cotton zip hoodie with brushed nickel two-way zipper and tonal embroidered Glamics crest.",
        fabricAndCare: [
            "100% Organic Cotton Fleece",
            "Cold machine wash",
            "Hang dry"
        ],
        sku: "GLM-HUD-015"
    },
    {
        id: "prod-16",
        slug: "sculpted-gold-hoop-earrings",
        title: "Sculpted Crescent Hoop Earrings",
        subtitle: "JEWELLERY ATELIER",
        category: "jewellery",
        subcategory: "Earrings",
        price: 58.0,
        originalPrice: 82.0,
        discountPercent: 29,
        rating: 5.0,
        reviewCount: 114,
        soldCount: 320,
        inStock: true,
        stockCount: 48,
        isFlashSale: false,
        isBestSelling: true,
        isSummerEdit: true,
        isFeatured: false,
        image: IMAGES.pink_sunglasses,
        gallery: [
            IMAGES.pink_sunglasses,
            IMAGES.mustard
        ],
        sizes: [
            "One Size"
        ],
        colors: [
            {
                name: "18k Gold",
                hex: "#D4AF37"
            }
        ],
        description: "Featherlight hollow-core crescent hoops with click-top post closures crafted for all-day comfort.",
        fabricAndCare: [
            "18k Gold Vermeil",
            "Hypoallergenic titanium posts",
            "Keep dry"
        ],
        sku: "GLM-JWL-016"
    }
];
const OUTFIT_PRESETS = [
    {
        id: "outfit-parisian-weekend",
        name: "Parisian Autumn Weekend",
        occasion: "Gallery Walk & Espresso",
        stylistNote: "Balances sculptural ochre cable knitwear with tailored ivory lines and a cognac leather carryall.",
        productIds: [
            "prod-01",
            "prod-08",
            "prod-16"
        ],
        bundleDiscountPercent: 15
    },
    {
        id: "outfit-riviera-sun",
        name: "Riviera Sun Escape",
        occasion: "Coastal Resort Afternoon",
        stylistNote: "Breathable washed Belgian linen paired with handwoven straw shade and 18k vermeil accents.",
        productIds: [
            "prod-04",
            "prod-14",
            "prod-12"
        ],
        bundleDiscountPercent: 15
    },
    {
        id: "outfit-atelier-mens",
        name: "Sandstone Atelier Edit",
        occasion: "Modern Creative Office",
        stylistNote: "Sharp Normandy flax overshirt layered over tailored linen trousers and hand-stitched court sneakers.",
        productIds: [
            "prod-03",
            "prod-13",
            "prod-11"
        ],
        bundleDiscountPercent: 15
    }
];
const INITIAL_REVIEWS = [
    {
        id: "rev-01",
        productId: "prod-01",
        productTitle: "Merino Cable Knit Sweater",
        authorName: "Wade Warren",
        authorRole: "Marketing Coordinator",
        avatar: IMAGES.mens_linen,
        rating: 5,
        title: "Exceptional wool weight and drape",
        comment: "The merino cable knit feels substantial without overheating. Tailoring around the shoulders looks crisp right out of the garment bag.",
        verifiedPurchase: true,
        createdAt: "2026-11-18"
    },
    {
        id: "rev-02",
        productId: "prod-05",
        productTitle: "Blush Tailored Atelier Blazer",
        authorName: "Esther Howard",
        authorRole: "Creative Director",
        avatar: IMAGES.pink_sunglasses,
        rating: 5,
        title: "My go-to tailored blazer this season",
        comment: "Wore the Blush Atelier Blazer to three client presentations in Paris. The silk-twill lining glides effortlessly and the brass buttons elevate denim instantly.",
        verifiedPurchase: true,
        createdAt: "2026-11-22"
    },
    {
        id: "rev-03",
        productId: "prod-03",
        productTitle: "Atelier Sand Linen Overshirt",
        authorName: "John Doe",
        authorRole: "Architectural Designer",
        avatar: IMAGES.mens_linen,
        rating: 5,
        title: "Breathable linen with real structure",
        comment: "Most linen shirts lose shape by noon, but Glamics used a dense weave that stays structured through travel and warm dinners.",
        verifiedPurchase: true,
        createdAt: "2026-11-28"
    },
    {
        id: "rev-04",
        productId: "prod-02",
        productTitle: "Ivory Boucle Knit Cardigan",
        authorName: "Leslie Alexander",
        authorRole: "Fashion Editor",
        avatar: IMAGES.white_cardigan,
        rating: 5,
        title: "Effortless capsule staple",
        comment: "Soft organic cotton blend with corozo buttons and zero pilling after multiple wears. Fast shipping and thoughtful recyclable packaging.",
        verifiedPurchase: true,
        createdAt: "2026-12-01"
    }
];
const INITIAL_BLOGS = [
    {
        id: "blog-01",
        slug: "capsule-wardrobe-trans-seasonal-knitwear",
        title: "Building a Trans-Seasonal Capsule Around Sculptural Knitwear",
        category: "Style Guide",
        author: "Elena Vance",
        authorRole: "Senior Style Editor",
        publishedDay: "15",
        publishedMonth: "Mar",
        publishedAt: "March 15, 2026",
        readTime: "5 min read",
        excerpt: "How three tactile knit silhouettes and a structured leather tote replace twenty impulse pieces in your weekly rotation.",
        content: [
            "A well-edited wardrobe relies on proportion, fabric weight, and color harmony rather than sheer closet volume. When transitioning between cool mornings and sunlit afternoons, medium-gauge merino wool and organic cotton boucle become the backbone of effortless layering.",
            "Start with an anchor tone—warm saffron, chalk ivory, or stone linen—that pairs cleanly with both crisp denim and tailored trousers. Rather than matching hardware strictly, contrast soft matte knits against structured vegetable-tanned leather.",
            "In our SoHo and Covent Garden ateliers, stylists recommend the 3-to-1 rule: three breathable tops for every pair of tailored trousers or midi skirt, finished with one signature outer layer such as a single-breasted wool-silk blazer."
        ],
        image: IMAGES.blog_pink,
        tags: [
            "Capsule Wardrobe",
            "Knitwear",
            "Editorial"
        ],
        comments: [
            {
                id: "bc-1",
                authorName: "Clara Moreau",
                comment: "The ochre sweater paired with ivory trousers has been my weekly uniform since picking it up last month.",
                createdAt: "2026-11-29"
            }
        ]
    },
    {
        id: "blog-02",
        slug: "normandy-flax-linen-atelier-craft",
        title: "Inside Our Normandy Flax Linen & Tailoring Atelier",
        category: "Craftsmanship",
        author: "Marcus Sterling",
        authorRole: "Head of Materials",
        publishedDay: "18",
        publishedMonth: "Mar",
        publishedAt: "March 18, 2026",
        readTime: "4 min read",
        excerpt: "Tracing our breathable summer overshirts from coastal rain-fed flax fields to slow-loomed garment-dyed finishing.",
        content: [
            "True European flax thrives along the cool, humid coastline between Normandy and Belgium, requiring zero artificial irrigation and minimal soil intervention.",
            "Once retted and spun into long-staple yarns, our mills enzyme-wash each bolt of fabric before cutting so your overshirt or pleated trouser arrives supple from the very first wear.",
            "Paired with natural mother-of-pearl buttons and double-needle felled seams, every piece in our Men's Linen Capsule is engineered to soften gracefully over decades."
        ],
        image: IMAGES.blog_couple,
        tags: [
            "Sustainability",
            "Linen",
            "Menswear"
        ],
        comments: []
    },
    {
        id: "blog-03",
        slug: "sunlit-atelier-resort-dressing",
        title: "The Sunlit Atelier: Effortless Resort Styling for Warm Evenings",
        category: "Lookbook",
        author: "Sophia Lin",
        authorRole: "Creative Lead",
        publishedDay: "22",
        publishedMonth: "Mar",
        publishedAt: "March 22, 2026",
        readTime: "6 min read",
        excerpt: "From rose-tinted bio-acetate eyewear to bias-cut mulberry silk, explore the textures defining this season's resort edit.",
        content: [
            "Warm-evening dressing is about movement. Bias-cut silk dresses and unlined linen blouses catch the breeze while holding clean, architectural lines around the collarbone and waist.",
            "Accessorize deliberately: a handwoven toquilla straw hat for late afternoon light, swapped for sculpted 18k gold vermeil hoops as dinner begins.",
            "Explore the complete resort capsule inside our Virtual Dressing Room to test proportions and bundle full looks with 15% atelier savings."
        ],
        image: IMAGES.rack_lookbook,
        tags: [
            "Resort",
            "Silk",
            "Accessories"
        ],
        comments: []
    }
];
const STORES = [
    {
        id: "store-soho",
        name: "Glamics SoHo Flagship",
        city: "New York",
        country: "United States",
        address: "142 Mercer Street, SoHo, NY 10012",
        phone: "+1 (500) 8001 8588",
        email: "soho@glamics.atelier",
        hours: "Mon–Sat 10:00 AM – 8:00 PM · Sun 11:00 AM – 6:00 PM",
        services: [
            "Private Styling",
            "Tailoring & Hemming",
            "Click & Collect",
            "Jewellery Engraving"
        ],
        image: IMAGES.rack_lookbook
    },
    {
        id: "store-london",
        name: "Glamics Covent Garden Atelier",
        city: "London",
        country: "United Kingdom",
        address: "28 King Street, Covent Garden, London WC2E 8JD",
        phone: "+44 20 7946 0821",
        email: "london@glamics.atelier",
        hours: "Mon–Sat 10:00 AM – 7:30 PM · Sun 12:00 PM – 6:00 PM",
        services: [
            "Private Styling",
            "Bespoke Alterations",
            "Click & Collect"
        ],
        image: IMAGES.mustard
    },
    {
        id: "store-paris",
        name: "Glamics Le Marais Boutique",
        city: "Paris",
        country: "France",
        address: "19 Rue des Francs-Bourgeois, 75004 Paris",
        phone: "+33 1 42 68 55 00",
        email: "paris@glamics.atelier",
        hours: "Tue–Sun 10:30 AM – 7:30 PM",
        services: [
            "Private Styling",
            "VIP Preview Lounge",
            "Leather Care"
        ],
        image: IMAGES.pink_sunglasses
    },
    {
        id: "store-tokyo",
        name: "Glamics Aoyama Concept Space",
        city: "Tokyo",
        country: "Japan",
        address: "5-7-21 Minami-Aoyama, Minato-ku, Tokyo 107-0062",
        phone: "+81 3 5555 0194",
        email: "tokyo@glamics.atelier",
        hours: "Daily 11:00 AM – 8:00 PM",
        services: [
            "Private Styling",
            "Archive Capsule",
            "Click & Collect"
        ],
        image: IMAGES.mens_linen
    }
];
const FAQS = [
    {
        id: "faq-1",
        category: "Orders & Shipping",
        question: "When do orders qualify for complimentary shipping?",
        answer: "All orders of $150 or more automatically receive complimentary express-tracked shipping. Orders under $150 ship for a flat $12 standard rate or $24 next-day express."
    },
    {
        id: "faq-2",
        category: "Orders & Shipping",
        question: "How quickly are atelier orders dispatched?",
        answer: "Orders placed before 2:00 PM EST Monday through Friday ship the same business day from our nearest regional hub with live tracking sent immediately via email."
    },
    {
        id: "faq-3",
        category: "Returns & Exchanges",
        question: "What is your return and size exchange policy?",
        answer: "We offer complimentary 30-day returns and instant size exchanges on unworn garments with original tags attached. Exchanges ship out as soon as your return label is scanned."
    },
    {
        id: "faq-4",
        category: "Returns & Exchanges",
        question: "Can I return online purchases at a physical Glamics store?",
        answer: "Yes. Bring your order confirmation number to any Glamics flagship in New York, London, Paris, or Tokyo for immediate in-store return or tailored exchange."
    },
    {
        id: "faq-5",
        category: "Sizing & Care",
        question: "How does Glamics sizing fit across Women's and Men's lines?",
        answer: "Our knitwear and linen overshirts follow a relaxed European tailored block. If you are between sizes and prefer a closer silhouette, size down; for effortless layering, select your regular size."
    },
    {
        id: "faq-6",
        category: "Sizing & Care",
        question: "How should I care for Merino wool and Mulberry silk pieces?",
        answer: "Always air merino knitwear between wears and hand wash cold with pH-neutral wool wash, drying flat away from direct sunlight. Silk items should be gently hand-washed or dry cleaned."
    },
    {
        id: "faq-7",
        category: "Payments & Promos",
        question: "Which promo codes are currently active?",
        answer: "Use code GLAMICS25 for 25% off your welcome order, SUMMER30 for 30% off seasonal hoodies and summer edits, or FLASH15 for an extra 15% off Flash Sale items."
    },
    {
        id: "faq-8",
        category: "Payments & Promos",
        question: "Do you support Cash on Delivery (COD)?",
        answer: "Yes! Cash on Delivery is available on eligible orders under $500 across metropolitan delivery zones. Select Cash on Delivery directly during checkout."
    }
];
const PROMO_CODES = {
    GLAMICS25: 0.25,
    SUMMER30: 0.3,
    FLASH15: 0.15,
    ATELIER15: 0.15
};
const FREE_SHIPPING_THRESHOLD = 150.0;
const STANDARD_SHIPPING_FEE = 12.0;
const EXPRESS_SHIPPING_FEE = 24.0;
const TAX_RATE = 0.08;
const AUTH_SECRET = "glamics-atelier-fastapi-session-secret";
const STATE_VERSION = 3;
const globalForServer = globalThis;
if (!globalForServer.__glamicsServerState || globalForServer.__glamicsServerVersion !== STATE_VERSION) {
    globalForServer.__glamicsServerState = {
        products: INITIAL_PRODUCTS.map((p)=>({
                ...p
            })),
        reviews: INITIAL_REVIEWS.map((r)=>({
                ...r
            })),
        blogs: INITIAL_BLOGS.map((b)=>({
                ...b,
                comments: [
                    ...b.comments
                ]
            })),
        carts: globalForServer.__glamicsServerState?.carts ?? new Map(),
        promos: globalForServer.__glamicsServerState?.promos ?? new Map(),
        wishlists: globalForServer.__glamicsServerState?.wishlists ?? new Map(),
        orders: globalForServer.__glamicsServerState?.orders ?? new Map(),
        newsletterEmails: globalForServer.__glamicsServerState?.newsletterEmails ?? new Set(),
        usersByEmail: globalForServer.__glamicsServerState?.usersByEmail ?? new Map(),
        sessionsByToken: globalForServer.__glamicsServerState?.sessionsByToken ?? new Map()
    };
    globalForServer.__glamicsServerVersion = STATE_VERSION;
}
const state = globalForServer.__glamicsServerState;
function roundMoney(v) {
    return Math.round((v + Number.EPSILON) * 100) / 100;
}
function hashPassword(password) {
    return __TURBOPACK__imported__module__$5b$externals$5d2f$node$3a$crypto__$5b$external$5d$__$28$node$3a$crypto$2c$__cjs$29$__["default"].createHmac("sha256", AUTH_SECRET).update(password).digest("hex");
}
function makeItemKey(productId, size, color) {
    return `${productId}::${size}::${color}`;
}
function parseItemKey(itemKey) {
    const parts = itemKey.split("::");
    if (parts.length !== 3) return [
        itemKey,
        "M",
        "Default"
    ];
    return [
        parts[0],
        parts[1],
        parts[2]
    ];
}
const serverEngine = {
    getHomeBootstrap () {
        const summer = state.products.filter((p)=>p.isSummerEdit).slice(0, 6);
        const all = state.products.slice(0, 12);
        const bestSelling = [
            ...state.products
        ].filter((p)=>p.isBestSelling).sort((a, b)=>b.soldCount - a.soldCount).slice(0, 12);
        const onSelling = [
            ...state.products
        ].filter((p)=>p.discountPercent >= 25).sort((a, b)=>b.discountPercent - a.discountPercent).slice(0, 12);
        const topRating = [
            ...state.products
        ].sort((a, b)=>b.rating - a.rating || b.reviewCount - a.reviewCount).slice(0, 12);
        const flashSale = state.products.filter((p)=>p.isFlashSale).slice(0, 4);
        const flashEnd = new Date(Date.now() + ((15 * 24 + 23) * 3600 + 44 * 60 + 50) * 1000).toISOString();
        return {
            heroSlides: HERO_SLIDES,
            quickCategories: QUICK_CATEGORIES,
            summerCollection: summer,
            topSellingByTab: {
                all,
                "best-selling": bestSelling,
                "on-selling": onSelling,
                "top-rating": topRating
            },
            collectionHighlights: COLLECTION_HIGHLIGHTS,
            flashSaleProducts: flashSale,
            featuredReviews: state.reviews.slice(0, 4),
            latestBlogs: state.blogs.slice(0, 3),
            flashSaleEndsAt: flashEnd
        };
    },
    queryCatalog (params) {
        let items = [
            ...state.products
        ];
        if (params.category && params.category.toLowerCase() !== "all") {
            const cat = params.category.toLowerCase();
            items = items.filter((p)=>p.category.toLowerCase() === cat || p.subcategory.toLowerCase().includes(cat));
        }
        if (params.subcategory) {
            const sub = params.subcategory.toLowerCase();
            items = items.filter((p)=>p.subcategory.toLowerCase().includes(sub));
        }
        if (params.tab === "best-selling") {
            items = items.filter((p)=>p.isBestSelling);
        } else if (params.tab === "on-selling") {
            items = items.filter((p)=>p.discountPercent >= 25);
        } else if (params.tab === "top-rating") {
            items = items.filter((p)=>p.rating >= 4.8);
        }
        if (params.flashSale) items = items.filter((p)=>p.isFlashSale);
        if (params.summerEdit) items = items.filter((p)=>p.isSummerEdit);
        if (params.q && params.q.trim()) {
            const q = params.q.trim().toLowerCase();
            items = items.filter((p)=>p.title.toLowerCase().includes(q) || p.subtitle.toLowerCase().includes(q) || p.category.toLowerCase().includes(q) || p.subcategory.toLowerCase().includes(q) || p.description.toLowerCase().includes(q));
        }
        if (params.minPrice !== undefined) items = items.filter((p)=>p.price >= params.minPrice);
        if (params.maxPrice !== undefined) items = items.filter((p)=>p.price <= params.maxPrice);
        if (params.size) {
            const s = params.size.toUpperCase();
            items = items.filter((p)=>p.sizes.some((sz)=>sz.toUpperCase() === s));
        }
        if (params.color) {
            const c = params.color.toLowerCase();
            items = items.filter((p)=>p.colors.some((col)=>col.name.toLowerCase().includes(c)));
        }
        const sort = params.sort ?? "featured";
        if (sort === "price-asc") items.sort((a, b)=>a.price - b.price);
        else if (sort === "price-desc") items.sort((a, b)=>b.price - a.price);
        else if (sort === "rating") items.sort((a, b)=>b.rating - a.rating || b.reviewCount - a.reviewCount);
        else if (sort === "newest") items.sort((a, b)=>b.id.localeCompare(a.id));
        else items.sort((a, b)=>Number(b.isFeatured) - Number(a.isFeatured) || b.soldCount - a.soldCount);
        const catCounts = new Map();
        const allSizes = [];
        for (const p of state.products){
            catCounts.set(p.category, (catCounts.get(p.category) ?? 0) + 1);
            for (const sz of p.sizes){
                if (!allSizes.includes(sz)) allSizes.push(sz);
            }
        }
        const labels = {
            women: "Women's",
            men: "Men's",
            kids: "Children's",
            jewellery: "Jewellery",
            hoodies: "Hoodies & Sweaters",
            bags: "Bags",
            shoes: "Footwear",
            accessories: "Accessories"
        };
        const pageSize = Math.min(48, Math.max(1, params.pageSize ?? 12));
        const total = items.length;
        const totalPages = Math.max(1, Math.ceil(total / pageSize));
        const page = Math.max(1, Math.min(params.page ?? 1, totalPages));
        const start = (page - 1) * pageSize;
        return {
            items: items.slice(start, start + pageSize),
            total,
            page,
            pageSize,
            totalPages,
            facets: {
                categories: Array.from(catCounts.entries()).map(([key, count])=>({
                        key,
                        label: labels[key] ?? key,
                        count
                    })),
                sizes: allSizes,
                priceRange: {
                    min: Math.min(...state.products.map((p)=>p.price)),
                    max: Math.max(...state.products.map((p)=>p.price))
                }
            }
        };
    },
    getProductDetail (slug) {
        const product = state.products.find((p)=>p.slug === slug || p.id === slug);
        if (!product) return null;
        const reviews = state.reviews.filter((r)=>r.productId === product.id);
        const related = state.products.filter((p)=>p.id !== product.id && p.category === product.category).slice(0, 4);
        if (related.length < 4) {
            for (const extra of state.products){
                if (extra.id !== product.id && !related.includes(extra)) {
                    related.push(extra);
                    if (related.length === 4) break;
                }
            }
        }
        return {
            product,
            reviews,
            related
        };
    },
    addProductReview (slug, payload) {
        const product = state.products.find((p)=>p.slug === slug || p.id === slug);
        if (!product) return null;
        const review = {
            id: `rev-${__TURBOPACK__imported__module__$5b$externals$5d2f$node$3a$crypto__$5b$external$5d$__$28$node$3a$crypto$2c$__cjs$29$__["default"].randomBytes(3).toString("hex")}`,
            productId: product.id,
            productTitle: product.title,
            authorName: payload.authorName.trim(),
            authorRole: (payload.authorRole || "Verified Buyer").trim(),
            avatar: IMAGES.mustard,
            rating: payload.rating,
            title: payload.title.trim(),
            comment: payload.comment.trim(),
            verifiedPurchase: true,
            createdAt: new Date().toISOString().slice(0, 10)
        };
        state.reviews.unshift(review);
        product.reviewCount += 1;
        const prodReviews = state.reviews.filter((r)=>r.productId === product.id);
        if (prodReviews.length > 0) {
            const avg = prodReviews.reduce((acc, r)=>acc + r.rating, 0) / prodReviews.length;
            product.rating = Math.round(avg * 10) / 10;
        }
        return review;
    },
    getOutfitPresets () {
        return OUTFIT_PRESETS;
    },
    buildCartSummary (sessionId, deliveryMethod = "standard") {
        const rawCart = state.carts.get(sessionId) ?? new Map();
        const wishlistIds = state.wishlists.get(sessionId) ?? [];
        const promoCode = state.promos.get(sessionId) ?? null;
        const items = [];
        let subtotal = 0;
        let itemCount = 0;
        for (const [itemKey, qty] of rawCart.entries()){
            if (qty <= 0) continue;
            const [productId, size, color] = parseItemKey(itemKey);
            const product = state.products.find((p)=>p.id === productId);
            if (!product) continue;
            const lineTotal = roundMoney(product.price * qty);
            subtotal = roundMoney(subtotal + lineTotal);
            itemCount += qty;
            items.push({
                itemKey,
                productId: product.id,
                slug: product.slug,
                title: product.title,
                subtitle: product.subtitle,
                image: product.image,
                unitPrice: product.price,
                originalPrice: product.originalPrice,
                quantity: qty,
                size,
                color,
                lineTotal
            });
        }
        const discountRate = promoCode ? PROMO_CODES[promoCode] ?? 0 : 0;
        const discountAmount = roundMoney(subtotal * discountRate);
        const discountedSubtotal = Math.max(0, roundMoney(subtotal - discountAmount));
        let shippingFee = 0;
        if (itemCount > 0) {
            if (deliveryMethod === "express") shippingFee = EXPRESS_SHIPPING_FEE;
            else if (discountedSubtotal >= FREE_SHIPPING_THRESHOLD) shippingFee = 0;
            else shippingFee = STANDARD_SHIPPING_FEE;
        }
        const amountToFreeShipping = Math.max(0, roundMoney(FREE_SHIPPING_THRESHOLD - discountedSubtotal));
        const taxAmount = itemCount > 0 ? roundMoney(discountedSubtotal * TAX_RATE) : 0;
        const total = roundMoney(discountedSubtotal + shippingFee + taxAmount);
        return {
            items,
            itemCount,
            subtotal,
            discountCode: discountRate > 0 ? promoCode : null,
            discountAmount,
            shippingFee,
            freeShippingThreshold: FREE_SHIPPING_THRESHOLD,
            amountToFreeShipping,
            taxAmount,
            total,
            wishlistIds: [
                ...wishlistIds
            ]
        };
    },
    addToCart (sessionId, payload) {
        const product = state.products.find((p)=>p.id === payload.productId);
        if (!product) throw new Error("Product not found");
        if (!product.inStock) throw new Error("Product is currently out of stock");
        let cart = state.carts.get(sessionId);
        if (!cart) {
            cart = new Map();
            state.carts.set(sessionId, cart);
        }
        const key = makeItemKey(product.id, payload.size, payload.color);
        cart.set(key, Math.min(20, (cart.get(key) ?? 0) + payload.quantity));
        return this.buildCartSummary(sessionId);
    },
    updateCartItem (sessionId, itemKey, quantity) {
        let cart = state.carts.get(sessionId);
        if (!cart) {
            cart = new Map();
            state.carts.set(sessionId, cart);
        }
        if (quantity <= 0) cart.delete(itemKey);
        else if (cart.has(itemKey)) cart.set(itemKey, Math.min(20, quantity));
        return this.buildCartSummary(sessionId);
    },
    removeCartItem (sessionId, itemKey) {
        const cart = state.carts.get(sessionId);
        cart?.delete(itemKey);
        return this.buildCartSummary(sessionId);
    },
    applyPromo (sessionId, code) {
        const normalized = code.trim().toUpperCase();
        if (!(normalized in PROMO_CODES)) {
            throw new Error("Invalid promo code. Try GLAMICS25, SUMMER30, or FLASH15.");
        }
        state.promos.set(sessionId, normalized);
        return this.buildCartSummary(sessionId);
    },
    clearPromo (sessionId) {
        state.promos.delete(sessionId);
        return this.buildCartSummary(sessionId);
    },
    addBundleToCart (sessionId, payload) {
        let cart = state.carts.get(sessionId);
        if (!cart) {
            cart = new Map();
            state.carts.set(sessionId, cart);
        }
        for (const pid of payload.productIds){
            const product = state.products.find((p)=>p.id === pid);
            if (!product) continue;
            const size = payload.sizes?.[pid] ?? product.sizes[0] ?? "M";
            const color = product.colors[0]?.name ?? "Default";
            const key = makeItemKey(product.id, size, color);
            cart.set(key, Math.min(20, (cart.get(key) ?? 0) + 1));
        }
        if (payload.productIds.length >= 2 && !state.promos.has(sessionId)) {
            state.promos.set(sessionId, "ATELIER15");
        }
        return this.buildCartSummary(sessionId);
    },
    toggleWishlist (sessionId, productId) {
        const product = state.products.find((p)=>p.id === productId);
        if (!product) throw new Error("Product not found");
        const list = state.wishlists.get(sessionId) ?? [];
        const idx = list.indexOf(productId);
        if (idx >= 0) list.splice(idx, 1);
        else list.push(productId);
        state.wishlists.set(sessionId, list);
        return this.buildCartSummary(sessionId);
    },
    processCheckout (sessionId, payload) {
        const summary = this.buildCartSummary(sessionId, payload.deliveryMethod);
        if (summary.items.length === 0) throw new Error("Your shopping bag is empty");
        if (payload.deliveryMethod === "cod" && summary.total > 500) {
            throw new Error("Cash on Delivery is available on orders up to $500.00");
        }
        const orderNumber = `GLM-${__TURBOPACK__imported__module__$5b$externals$5d2f$node$3a$crypto__$5b$external$5d$__$28$node$3a$crypto$2c$__cjs$29$__["default"].randomBytes(3).toString("hex").toUpperCase()}`;
        const estDays = payload.deliveryMethod === "express" ? 2 : 5;
        const estDate = new Date(Date.now() + estDays * 86400000).toLocaleDateString("en-US", {
            month: "long",
            day: "numeric",
            year: "numeric"
        });
        const confirmation = {
            orderNumber,
            status: "Confirmed — Preparing Atelier Dispatch",
            createdAt: new Date().toISOString(),
            deliveryMethod: payload.deliveryMethod,
            paymentMethod: payload.paymentMethod,
            estimatedDelivery: estDate,
            shippingAddress: payload.shippingAddress,
            items: summary.items.map((i)=>({
                    productId: i.productId,
                    title: i.title,
                    image: i.image,
                    size: i.size,
                    color: i.color,
                    quantity: i.quantity,
                    unitPrice: i.unitPrice,
                    lineTotal: i.lineTotal
                })),
            subtotal: summary.subtotal,
            discountAmount: summary.discountAmount,
            shippingFee: summary.shippingFee,
            taxAmount: summary.taxAmount,
            total: summary.total
        };
        const existing = state.orders.get(sessionId) ?? [];
        existing.unshift(confirmation);
        state.orders.set(sessionId, existing);
        state.carts.set(sessionId, new Map());
        state.promos.delete(sessionId);
        return confirmation;
    },
    listOrders (sessionId) {
        return state.orders.get(sessionId) ?? [];
    },
    registerUser (payload) {
        const emailKey = payload.email.toLowerCase().trim();
        if (state.usersByEmail.has(emailKey)) {
            throw new Error("An account with this email already exists");
        }
        const user = {
            id: `usr-${__TURBOPACK__imported__module__$5b$externals$5d2f$node$3a$crypto__$5b$external$5d$__$28$node$3a$crypto$2c$__cjs$29$__["default"].randomBytes(4).toString("hex")}`,
            fullName: payload.fullName.trim(),
            email: emailKey,
            role: "customer",
            createdAt: new Date().toISOString()
        };
        state.usersByEmail.set(emailKey, {
            user,
            passwordHash: hashPassword(payload.password)
        });
        const accessToken = `glm_tok_${__TURBOPACK__imported__module__$5b$externals$5d2f$node$3a$crypto__$5b$external$5d$__$28$node$3a$crypto$2c$__cjs$29$__["default"].randomBytes(20).toString("hex")}`;
        state.sessionsByToken.set(accessToken, emailKey);
        return {
            accessToken,
            tokenType: "bearer",
            user
        };
    },
    loginUser (payload) {
        const emailKey = payload.email.toLowerCase().trim();
        const record = state.usersByEmail.get(emailKey);
        if (!record || record.passwordHash !== hashPassword(payload.password)) {
            throw new Error("Invalid email or password");
        }
        const accessToken = `glm_tok_${__TURBOPACK__imported__module__$5b$externals$5d2f$node$3a$crypto__$5b$external$5d$__$28$node$3a$crypto$2c$__cjs$29$__["default"].randomBytes(20).toString("hex")}`;
        state.sessionsByToken.set(accessToken, emailKey);
        return {
            accessToken,
            tokenType: "bearer",
            user: record.user
        };
    },
    getUserByToken (authHeader) {
        if (!authHeader) return null;
        const token = authHeader.replace(/^Bearer\s+/i, "").trim();
        const emailKey = state.sessionsByToken.get(token);
        if (!emailKey) return null;
        return state.usersByEmail.get(emailKey)?.user ?? null;
    },
    listBlogs (category) {
        if (category && category.toLowerCase() !== "all") {
            return state.blogs.filter((b)=>b.category.toLowerCase() === category.toLowerCase());
        }
        return state.blogs;
    },
    getBlog (slug) {
        return state.blogs.find((b)=>b.slug === slug || b.id === slug) ?? null;
    },
    addBlogComment (slug, payload) {
        const post = state.blogs.find((b)=>b.slug === slug || b.id === slug);
        if (!post) return null;
        post.comments.push({
            id: `bc-${__TURBOPACK__imported__module__$5b$externals$5d2f$node$3a$crypto__$5b$external$5d$__$28$node$3a$crypto$2c$__cjs$29$__["default"].randomBytes(3).toString("hex")}`,
            authorName: payload.authorName.trim(),
            comment: payload.comment.trim(),
            createdAt: new Date().toISOString().slice(0, 10)
        });
        return post;
    },
    listReviews (rating) {
        if (rating) return state.reviews.filter((r)=>r.rating === rating);
        return state.reviews;
    },
    listStores (city) {
        if (city && city.toLowerCase() !== "all") {
            return STORES.filter((s)=>s.city.toLowerCase() === city.toLowerCase());
        }
        return STORES;
    },
    bookAppointment (payload) {
        const store = STORES.find((s)=>s.id === payload.storeId);
        if (!store) throw new Error("Store location not found");
        return {
            appointmentId: `APT-${__TURBOPACK__imported__module__$5b$externals$5d2f$node$3a$crypto__$5b$external$5d$__$28$node$3a$crypto$2c$__cjs$29$__["default"].randomBytes(3).toString("hex").toUpperCase()}`,
            storeName: store.name,
            preferredDate: payload.preferredDate,
            service: payload.service,
            message: `Confirmed ${payload.service} at ${store.name} for ${payload.preferredDate}.`
        };
    },
    listFaqs (category) {
        if (category && category.toLowerCase() !== "all") {
            return FAQS.filter((f)=>f.category.toLowerCase() === category.toLowerCase());
        }
        return FAQS;
    },
    subscribeNewsletter (email) {
        const normalized = email.toLowerCase().trim();
        state.newsletterEmails.add(normalized);
        return {
            subscribed: true,
            email: normalized,
            promoCode: "GLAMICS25",
            message: "Welcome to Glamics Atelier! Use code GLAMICS25 for 25% off your first order."
        };
    },
    submitContact (payload) {
        return {
            ticketId: `TKT-${__TURBOPACK__imported__module__$5b$externals$5d2f$node$3a$crypto__$5b$external$5d$__$28$node$3a$crypto$2c$__cjs$29$__["default"].randomBytes(3).toString("hex").toUpperCase()}`,
            message: `Thank you ${payload.fullName}. Your inquiry has been assigned to our concierge team.`
        };
    }
};
}),"[externals]/crypto [external] (crypto, cjs)",((__turbopack_context__, module, exports) => {

var mod = __turbopack_context__.x("crypto", () => require("crypto"));

module.exports = mod;
}),"[externals]/next/dist/compiled/@opentelemetry/api [external] (next/dist/compiled/@opentelemetry/api, cjs)",((__turbopack_context__, module, exports) => {

var mod = __turbopack_context__.x("next/dist/compiled/@opentelemetry/api", () => require("next/dist/compiled/@opentelemetry/api"));

module.exports = mod;
}),"[externals]/next/dist/compiled/next-server/app-page-turbo.runtime.dev.js [external] (next/dist/compiled/next-server/app-page-turbo.runtime.dev.js, cjs)",((__turbopack_context__, module, exports) => {

var mod = __turbopack_context__.x("next/dist/compiled/next-server/app-page-turbo.runtime.dev.js", () => require("next/dist/compiled/next-server/app-page-turbo.runtime.dev.js"));

module.exports = mod;
}),"[externals]/next/dist/compiled/next-server/app-route-turbo.runtime.dev.js [external] (next/dist/compiled/next-server/app-route-turbo.runtime.dev.js, cjs)",((__turbopack_context__, module, exports) => {

var mod = __turbopack_context__.x("next/dist/compiled/next-server/app-route-turbo.runtime.dev.js", () => require("next/dist/compiled/next-server/app-route-turbo.runtime.dev.js"));

module.exports = mod;
}),"[externals]/next/dist/server/app-render/action-async-storage.external.js [external] (next/dist/server/app-render/action-async-storage.external.js, cjs)",((__turbopack_context__, module, exports) => {

var mod = __turbopack_context__.x("next/dist/server/app-render/action-async-storage.external.js", () => require("next/dist/server/app-render/action-async-storage.external.js"));

module.exports = mod;
}),"[externals]/next/dist/server/app-render/after-task-async-storage.external.js [external] (next/dist/server/app-render/after-task-async-storage.external.js, cjs)",((__turbopack_context__, module, exports) => {

var mod = __turbopack_context__.x("next/dist/server/app-render/after-task-async-storage.external.js", () => require("next/dist/server/app-render/after-task-async-storage.external.js"));

module.exports = mod;
}),"[externals]/next/dist/server/app-render/work-async-storage.external.js [external] (next/dist/server/app-render/work-async-storage.external.js, cjs)",((__turbopack_context__, module, exports) => {

var mod = __turbopack_context__.x("next/dist/server/app-render/work-async-storage.external.js", () => require("next/dist/server/app-render/work-async-storage.external.js"));

module.exports = mod;
}),"[externals]/next/dist/server/app-render/work-unit-async-storage.external.js [external] (next/dist/server/app-render/work-unit-async-storage.external.js, cjs)",((__turbopack_context__, module, exports) => {

var mod = __turbopack_context__.x("next/dist/server/app-render/work-unit-async-storage.external.js", () => require("next/dist/server/app-render/work-unit-async-storage.external.js"));

module.exports = mod;
}),"[externals]/next/dist/server/runtime-reacts.external.js [external] (next/dist/server/runtime-reacts.external.js, cjs)",((__turbopack_context__, module, exports) => {

var mod = __turbopack_context__.x("next/dist/server/runtime-reacts.external.js", () => require("next/dist/server/runtime-reacts.external.js"));

module.exports = mod;
}),"[externals]/next/dist/shared/lib/no-fallback-error.external.js [external] (next/dist/shared/lib/no-fallback-error.external.js, cjs)",((__turbopack_context__, module, exports) => {

var mod = __turbopack_context__.x("next/dist/shared/lib/no-fallback-error.external.js", () => require("next/dist/shared/lib/no-fallback-error.external.js"));

module.exports = mod;
}),"[externals]/node:crypto [external] (node:crypto, cjs)",((__turbopack_context__, module, exports) => {

var mod = __turbopack_context__.x("node:crypto", () => require("node:crypto"));

module.exports = mod;
}),"[externals]/node:stream [external] (node:stream, cjs)",((__turbopack_context__, module, exports) => {

var mod = __turbopack_context__.x("node:stream", () => require("node:stream"));

module.exports = mod;
}),"[externals]/path [external] (path, cjs)",((__turbopack_context__, module, exports) => {

var mod = __turbopack_context__.x("path", () => require("path"));

module.exports = mod;
})];

//# sourceMappingURL=%5Broot-of-the-server%5D__0s266n90qe_m4._.js.map