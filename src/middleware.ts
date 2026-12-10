import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

// Rate limiting is performed in Node.js route handlers / NextAuth authorize.
// Keep middleware Edge-compatible; MongoDB-backed Mongoose code must not run here.
export function middleware(_req: NextRequest) {
  return NextResponse.next();
}

export const config = { matcher: ["/api/auth/:path*"] };
