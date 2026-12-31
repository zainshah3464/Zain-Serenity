import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

// Keep middleware Edge-compatible. MongoDB-backed rate limiting runs in Node.js route handlers.
export function middleware(request: NextRequest) {
  const readOnlyWrite = request.nextUrl.pathname.startsWith("/api/admin/") && ["POST", "PUT", "PATCH", "DELETE"].includes(request.method) && process.env.DEMO_READ_ONLY === "true";
  const response = readOnlyWrite
    ? NextResponse.json({ error: "This demonstration workspace is read-only. Disable DEMO_READ_ONLY to allow administrative changes." }, { status: 403 })
    : NextResponse.next();
  response.headers.set("X-Content-Type-Options", "nosniff");
  response.headers.set("X-Frame-Options", "DENY");
  response.headers.set("Referrer-Policy", "strict-origin-when-cross-origin");
  response.headers.set("Permissions-Policy", "camera=(), microphone=(), geolocation=()");
  response.headers.set("Cross-Origin-Resource-Policy", "same-site");
  response.headers.set("Cross-Origin-Opener-Policy", "same-origin-allow-popups");
  if (process.env.NODE_ENV === "production") response.headers.set("Content-Security-Policy", [
    "default-src 'self'", "base-uri 'self'", "object-src 'none'", "frame-ancestors 'none'", "form-action 'self'",
    "script-src 'self' 'unsafe-inline' 'wasm-unsafe-eval' https://www.googletagmanager.com",
    "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
    "img-src 'self' data: blob: https:", "font-src 'self' data: https://fonts.gstatic.com",
    "connect-src 'self' blob: https://www.google-analytics.com https://analytics.google.com https://api.cloudinary.com https://res.cloudinary.com https://*.cloudinary.com",
    "media-src 'self' blob: https:", "worker-src 'self' blob:",
    "frame-src 'self' https://www.google.com https://maps.google.com",
  ].join("; "));
  if (process.env.NODE_ENV === "production") response.headers.set("Strict-Transport-Security", "max-age=31536000; includeSubDomains");
  return response;
}

export const config = { matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"] };
