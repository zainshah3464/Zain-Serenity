import { NextResponse } from "next/server";
import dbConnect from "@/lib/dbConnect";
import User from "@/models/User";
import { encode } from "next-auth/jwt";
import { cookies } from "next/headers";
import { hashAuthToken } from "@/lib/authTokens";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const token = searchParams.get("token");
  const email = searchParams.get("email")?.trim().toLowerCase();
  if (!token || !/^[a-f0-9]{64}$/i.test(token) || !email || !process.env.NEXTAUTH_SECRET) {
    return NextResponse.redirect(new URL("/login?error=invalid_token", req.url));
  }
  await dbConnect();
  const user = await User.findOneAndUpdate(
    { email, $or: [{ verificationToken: hashAuthToken(token) }, { verificationToken: token }], verificationTokenExpiry: { $gt: Date.now() } },
    { $set: { isVerified: true }, $unset: { verificationToken: 1, verificationTokenExpiry: 1 } },
    { new: true }
  ).select("_id email role sessionVersion");
  if (!user) return NextResponse.redirect(new URL("/login?error=invalid_or_expired_token", req.url));

  const sessionToken = await encode({
    token: {
      id: user._id.toString(),
      sub: user._id.toString(),
      email: user.email,
      role: user.role,
      sessionVersion: user.sessionVersion ?? 0,
    },
    secret: process.env.NEXTAUTH_SECRET,
  });
  const cookieStore = await cookies();
  const cookieName = process.env.NODE_ENV === "production" ? "__Secure-next-auth.session-token" : "next-auth.session-token";
  cookieStore.set(cookieName, sessionToken, {
    httpOnly: true, secure: process.env.NODE_ENV === "production",
    sameSite: "lax", path: "/", maxAge: 30 * 24 * 60 * 60,
  });
  return NextResponse.redirect(new URL(user.role === "admin" ? "/admin" : "/", req.url));
}