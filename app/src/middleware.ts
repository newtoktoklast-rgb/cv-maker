import { NextRequest, NextResponse } from "next/server";
import { getSessionCookie } from "better-auth/cookies";

type RateLimitEntry = { count: number; resetAt: number };
const rateStore = new Map<string, RateLimitEntry>();

function getIp(request: NextRequest) {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) return forwarded.split(",")[0]?.trim() || "unknown";
  return request.headers.get("x-real-ip") || "unknown";
}

function checkRateLimit(key: string, limit: number, windowMs: number) {
  const t = Date.now();
  const existing = rateStore.get(key);
  if (!existing || existing.resetAt <= t) {
    rateStore.set(key, { count: 1, resetAt: t + windowMs });
    return { ok: true, resetAt: t + windowMs };
  }
  if (existing.count >= limit) return { ok: false, resetAt: existing.resetAt };
  existing.count += 1;
  return { ok: true, resetAt: existing.resetAt };
}

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const ip = getIp(request);

  if (pathname.startsWith("/api/auth")) {
    const rl = checkRateLimit(`auth:${ip}`, 30, 60 * 1000);
    if (!rl.ok) {
      return NextResponse.json(
        { error: "Too many requests. Please try again later." },
        { status: 429, headers: { "Retry-After": String(Math.max(1, Math.ceil((rl.resetAt - Date.now()) / 1000))) } }
      );
    }
    return NextResponse.next();
  }

  if (pathname.startsWith("/dashboard")) {
    const sessionCookie = getSessionCookie(request);
    if (!sessionCookie) {
      return NextResponse.redirect(new URL("/sign-in", request.url));
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/dashboard/:path*", "/api/auth/:path*"],
};
