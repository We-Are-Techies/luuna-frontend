import { type NextRequest, NextResponse } from "next/server";

import { env } from "./config/env";
import { accessClaims } from "./services/access-claims";

/**
 * Protected route prefixes that require authentication.
 */
const PROTECTED_PREFIXES = ["/admin"];

/**
 * Auth routes — redirect authenticated users away from these.
 */
const AUTH_ROUTES = ["/login", "/register"];

// In-flight work only. Never share responses between different sessions.
const pending = new Map<string, Promise<string[] | null>>();
function renew(cookie: string) {
  const existing = pending.get(cookie);
  if (existing) return existing;
  const job = (async () => {
    const response = await fetch(
      env.apiBaseUrl.replace(/\/$/, "") + "/auth/refresh",
      {
        method: "POST",
        cache: "no-store",
        redirect: "error",
        signal: AbortSignal.timeout(10000),
        headers: { cookie: "refresh_token=" + encodeURIComponent(cookie) },
      },
    );
    if (response.status === 401 || response.status === 403) return null;
    if (!response.ok) throw new Error("Session service unavailable");
    return response.headers
      .getSetCookie()
      .filter((value) => /^(access_token|refresh_token)=/.test(value));
  })().finally(() => pending.delete(cookie));
  pending.set(cookie, job);
  return job;
}

export async function proxy(request: NextRequest) {
  const path = request.nextUrl.pathname.toLowerCase();
  const refresh = request.cookies.get("refresh_token")?.value;
  if (path === "/login" && request.nextUrl.searchParams.get("expired") === "1")
    return NextResponse.next();
  let claims = accessClaims(request.cookies.get("access_token")?.value);
  let headers: string[] | null = [];
  const protectedPath =
    /^\/(admin|profile)(\/|$)/.test(path) && path !== "/profile/wishlist";
  if (
    request.method === "GET" &&
    !claims &&
    refresh &&
    (protectedPath ||
      path === "/profile/wishlist" ||
      AUTH_ROUTES.includes(path) ||
      path === "/order-checkout")
  ) {
    try {
      headers = await renew(refresh);
      if (headers) {
        const nextCookies = headers.map((raw) => raw.split(";")[0]!.split("="));
        claims = accessClaims(
          nextCookies.find(([key]) => key === "access_token")?.[1],
        );
        if (
          !claims ||
          !nextCookies.some(([key, value]) => key === "refresh_token" && value)
        )
          throw new Error("Incomplete session");
        for (const [name, value] of nextCookies)
          request.cookies.set(name!, value!);
      }
    } catch {
      if (protectedPath)
        return new NextResponse(
          "Session renewal temporarily unavailable. Please retry.",
          {
            status: 503,
            headers: { "Cache-Control": "no-store", "Retry-After": "5" },
          },
        );
      return NextResponse.next();
    }
  }
  const response = route(request, claims?.role, Boolean(headers?.length));
  if (headers === null) {
    response.cookies.delete("access_token");
    response.cookies.delete("refresh_token");
  } else
    for (const header of headers) response.headers.append("Set-Cookie", header);
  if (headers === null || headers.length)
    response.headers.set("Cache-Control", "private, no-store");
  return response;
}

function route(
  request: NextRequest,
  currentRole: string | undefined,
  refreshed: boolean,
) {
  const next = () =>
    refreshed
      ? NextResponse.next({ request: { headers: request.headers } })
      : NextResponse.next();
  const { pathname } = request.nextUrl;
  const lowerPathname = pathname.toLowerCase();
  const isAuthenticated = currentRole !== undefined;
  const role = currentRole ?? "";
  const isAdminRole = role === "admin" || role === "super admin";
  const isBillingUser = role === "billing user";

  // 1. Protection for /admin routes
  const isProtectedRoute = PROTECTED_PREFIXES.some((prefix) =>
    lowerPathname.startsWith(prefix),
  );
  if (isProtectedRoute) {
    if (!isAuthenticated) {
      const loginUrl = new URL("/login", request.url);
      loginUrl.searchParams.set("redirect", pathname + request.nextUrl.search);
      return NextResponse.redirect(loginUrl);
    }

    if (lowerPathname.startsWith("/admin/replacements") && role !== "admin")
      return NextResponse.redirect(new URL("/", request.url));
    // Only admin and billing user roles can access /admin routes
    if (!isAdminRole && !isBillingUser) {
      return NextResponse.redirect(new URL("/", request.url));
    }

    // Role-based restrictions inside /admin: billing users can only access /admin/billing
    if (isBillingUser) {
      const isBillingPath = lowerPathname.startsWith("/admin/billing");
      if (!isBillingPath) {
        return NextResponse.redirect(new URL("/admin/billing", request.url));
      }
    }
  }

  // 2. Strict access control for /profile and its sub-routes (/profile/*)
  const isProfileRoute =
    lowerPathname === "/profile" || lowerPathname.startsWith("/profile/");
  if (
    isProfileRoute &&
    (lowerPathname !== "/profile/wishlist" || isAuthenticated)
  ) {
    // If not authenticated, redirect to /login with return URL
    if (!isAuthenticated) {
      const loginUrl = new URL("/login", request.url);
      loginUrl.searchParams.set("redirect", pathname + request.nextUrl.search);
      return NextResponse.redirect(loginUrl);
    }

    // Admin/Billing accounts should be routed to their respective dashboards instead of customer profile
    if (isAdminRole) {
      return NextResponse.redirect(new URL("/admin/dashboard", request.url));
    }
    if (isBillingUser) {
      return NextResponse.redirect(new URL("/admin/billing", request.url));
    }

    return next();
  }

  // 3. Redirect already-authenticated users away from auth routes (/login, /register)
  const isAuthRoute = AUTH_ROUTES.some((route) =>
    lowerPathname.startsWith(route),
  );
  if (isAuthRoute && isAuthenticated) {
    if (isAdminRole) {
      return NextResponse.redirect(new URL("/admin/dashboard", request.url));
    } else if (isBillingUser) {
      return NextResponse.redirect(new URL("/admin/billing", request.url));
    } else {
      const redirectParam = request.nextUrl.searchParams.get("redirect");
      if (
        redirectParam &&
        redirectParam.startsWith("/") &&
        !redirectParam.startsWith("//") &&
        !redirectParam.includes(":")
      ) {
        return NextResponse.redirect(new URL(redirectParam, request.url));
      }
      return NextResponse.redirect(new URL("/", request.url));
    }
  }

  return next();
}

export const config = {
  matcher: [
    /*
     * Match all request paths except:
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico, sitemap.xml, robots.txt
     * - Public assets
     */
    "/((?!_next/static|_next/image|favicon.ico|sitemap.xml|robots.txt).*)",
  ],
};
