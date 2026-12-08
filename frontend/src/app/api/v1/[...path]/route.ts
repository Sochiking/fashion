import { NextRequest, NextResponse } from "next/server";
import { serverEngine } from "@/lib/server-engine";
import type { ProductTabFilter, SortOption } from "@/types/api";

const FASTAPI_URL = process.env.FASTAPI_URL?.replace(/\/$/, "");

async function tryProxyToFastAPI(
  request: NextRequest,
  pathSegments: string[],
  rawBody?: string
): Promise<NextResponse | null> {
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
    const timer = setTimeout(() => controller.abort(), 1500);
    const upstream = await fetch(targetUrl, {
      method: request.method,
      headers,
      body: request.method === "GET" || request.method === "HEAD" ? undefined : rawBody,
      signal: controller.signal,
    });
    clearTimeout(timer);

    const text = await upstream.text();
    return new NextResponse(text, {
      status: upstream.status,
      headers: {
        "content-type": upstream.headers.get("content-type") ?? "application/json",
        "x-backend-provider": "python-fastapi",
      },
    });
  } catch {
    return null;
  }
}

async function handleRequest(
  request: NextRequest,
  context: { params: Promise<{ path: string[] }> }
): Promise<NextResponse> {
  const { path } = await context.params;
  const rawBody =
    request.method === "GET" || request.method === "HEAD" ? undefined : await request.text();

  const proxied = await tryProxyToFastAPI(request, path, rawBody);
  if (proxied) return proxied;

  const sessionId = request.headers.get("x-session-id") || "guest-session";
  const authHeader = request.headers.get("authorization");
  const route = path.join("/");
  const search = request.nextUrl.searchParams;

  const parseJson = <T,>(): T => {
    if (!rawBody) throw new Error("Missing JSON body");
    return JSON.parse(rawBody) as T;
  };

  try {
    if (request.method === "GET" && route === "health") {
      return NextResponse.json({ status: "ok", service: "glamics-nextjs-engine" });
    }

    if (request.method === "GET" && route === "home") {
      return NextResponse.json(serverEngine.getHomeBootstrap());
    }

    if (request.method === "GET" && route === "products") {
      const result = serverEngine.queryCatalog({
        category: search.get("category") ?? undefined,
        subcategory: search.get("subcategory") ?? undefined,
        tab: (search.get("tab") as ProductTabFilter | null) ?? undefined,
        q: search.get("q") ?? undefined,
        sort: (search.get("sort") as SortOption | null) ?? "featured",
        minPrice: search.get("minPrice") ? Number(search.get("minPrice")) : undefined,
        maxPrice: search.get("maxPrice") ? Number(search.get("maxPrice")) : undefined,
        size: search.get("size") ?? undefined,
        color: search.get("color") ?? undefined,
        flashSale: search.get("flashSale") === "true",
        summerEdit: search.get("summerEdit") === "true",
        page: search.get("page") ? Number(search.get("page")) : 1,
        pageSize: search.get("pageSize") ? Number(search.get("pageSize")) : 12,
      });
      return NextResponse.json(result);
    }

    if (request.method === "GET" && path[0] === "products" && path.length === 2) {
      const detail = serverEngine.getProductDetail(decodeURIComponent(path[1]));
      if (!detail) return NextResponse.json({ detail: "Product not found" }, { status: 404 });
      return NextResponse.json(detail);
    }

    if (request.method === "POST" && path[0] === "products" && path[2] === "reviews") {
      const review = serverEngine.addProductReview(decodeURIComponent(path[1]), parseJson());
      if (!review) return NextResponse.json({ detail: "Product not found" }, { status: 404 });
      return NextResponse.json(review, { status: 201 });
    }

    if (request.method === "GET" && route === "outfits") {
      return NextResponse.json(serverEngine.getOutfitPresets());
    }

    if (request.method === "GET" && route === "cart") {
      return NextResponse.json(serverEngine.buildCartSummary(sessionId));
    }

    if (request.method === "POST" && route === "cart/items") {
      return NextResponse.json(serverEngine.addToCart(sessionId, parseJson()));
    }

    if (request.method === "PATCH" && path[0] === "cart" && path[1] === "items" && path[2]) {
      const body = parseJson<{ quantity: number }>();
      return NextResponse.json(
        serverEngine.updateCartItem(sessionId, decodeURIComponent(path[2]), body.quantity)
      );
    }

    if (request.method === "DELETE" && path[0] === "cart" && path[1] === "items" && path[2]) {
      return NextResponse.json(
        serverEngine.removeCartItem(sessionId, decodeURIComponent(path[2]))
      );
    }

    if (request.method === "POST" && route === "cart/promo") {
      const body = parseJson<{ code: string }>();
      return NextResponse.json(serverEngine.applyPromo(sessionId, body.code));
    }

    if (request.method === "DELETE" && route === "cart/promo") {
      return NextResponse.json(serverEngine.clearPromo(sessionId));
    }

    if (request.method === "POST" && route === "cart/bundle") {
      return NextResponse.json(serverEngine.addBundleToCart(sessionId, parseJson()));
    }

    if (request.method === "POST" && path[0] === "wishlist" && path[1]) {
      return NextResponse.json(serverEngine.toggleWishlist(sessionId, decodeURIComponent(path[1])));
    }

    if (request.method === "POST" && route === "checkout") {
      return NextResponse.json(serverEngine.processCheckout(sessionId, parseJson()), {
        status: 201,
      });
    }

    if (request.method === "GET" && route === "orders") {
      return NextResponse.json(serverEngine.listOrders(sessionId));
    }

    if (request.method === "POST" && route === "auth/register") {
      return NextResponse.json(serverEngine.registerUser(parseJson()), { status: 201 });
    }

    if (request.method === "POST" && route === "auth/login") {
      try {
        return NextResponse.json(serverEngine.loginUser(parseJson()));
      } catch (err) {
        return NextResponse.json(
          { detail: err instanceof Error ? err.message : "Unauthorized" },
          { status: 401 }
        );
      }
    }

    if (request.method === "GET" && route === "auth/me") {
      const user = serverEngine.getUserByToken(authHeader);
      if (!user) return NextResponse.json({ detail: "Not authenticated" }, { status: 401 });
      return NextResponse.json(user);
    }

    if (request.method === "GET" && route === "blogs") {
      return NextResponse.json(serverEngine.listBlogs(search.get("category") ?? undefined));
    }

    if (request.method === "GET" && path[0] === "blogs" && path.length === 2) {
      const post = serverEngine.getBlog(decodeURIComponent(path[1]));
      if (!post) return NextResponse.json({ detail: "Article not found" }, { status: 404 });
      return NextResponse.json(post);
    }

    if (request.method === "POST" && path[0] === "blogs" && path[2] === "comments") {
      const updated = serverEngine.addBlogComment(decodeURIComponent(path[1]), parseJson());
      if (!updated) return NextResponse.json({ detail: "Article not found" }, { status: 404 });
      return NextResponse.json(updated, { status: 201 });
    }

    if (request.method === "GET" && route === "reviews") {
      const ratingParam = search.get("rating");
      return NextResponse.json(
        serverEngine.listReviews(ratingParam ? Number(ratingParam) : undefined)
      );
    }

    if (request.method === "GET" && route === "stores") {
      return NextResponse.json(serverEngine.listStores(search.get("city") ?? undefined));
    }

    if (request.method === "POST" && route === "stores/appointments") {
      return NextResponse.json(serverEngine.bookAppointment(parseJson()), { status: 201 });
    }

    if (request.method === "GET" && route === "faqs") {
      return NextResponse.json(serverEngine.listFaqs(search.get("category") ?? undefined));
    }

    if (request.method === "POST" && route === "newsletter") {
      const body = parseJson<{ email: string }>();
      return NextResponse.json(serverEngine.subscribeNewsletter(body.email), { status: 201 });
    }

    if (request.method === "POST" && route === "contact") {
      return NextResponse.json(serverEngine.submitContact(parseJson()), { status: 201 });
    }

    return NextResponse.json({ detail: `Endpoint /api/v1/${route} not found` }, { status: 404 });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Bad request";
    return NextResponse.json({ detail: message }, { status: 400 });
  }
}

export const GET = handleRequest;
export const POST = handleRequest;
export const PATCH = handleRequest;
export const DELETE = handleRequest;
