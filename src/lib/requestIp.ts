import { isIP } from "node:net";

/**
 * Vercel terminates the public connection and supplies x-real-ip.
 * Forwarded-for is deliberately not trusted as a fallback because a caller
 * can prepend arbitrary values unless the entire proxy chain is controlled.
 */
export function getClientIp(request: Pick<Request, "headers">): string {
  const realIp = request.headers.get("x-real-ip")?.trim();
  return realIp && isIP(realIp) ? realIp : "unknown";
}
