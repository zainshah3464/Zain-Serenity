import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import dbConnect from "@/lib/dbConnect";
import User from "@/models/User";

function escapeRegex(value: string) {
  const special = new Set([".", "*", "+", "?", "^", "$", "{", "}", "(", ")", "|", "[", "]", "\\"]);
  return [...value].map((character) => special.has(character) ? "\\" + character : character).join("");
}

export async function GET(request: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user || session.user.role !== "admin") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { searchParams } = new URL(request.url);
  const pageValue = Number(searchParams.get("page") || 1);
  const limitValue = Number(searchParams.get("limit") || 25);
  const page = Number.isSafeInteger(pageValue) && pageValue > 0 ? pageValue : 1;
  const limit = Number.isSafeInteger(limitValue) && limitValue > 0 ? Math.min(limitValue, 100) : 25;
  const query = searchParams.get("q")?.trim().slice(0, 100);
  const filter: Record<string, unknown> = {};
  if (query) {
    const safeQuery = escapeRegex(query);
    filter.$or = [
      { name: { $regex: safeQuery, $options: "i" } },
      { email: { $regex: safeQuery, $options: "i" } },
    ];
  }
  const role = searchParams.get("role");
  if (role === "admin" || role === "customer") filter.role = role;
  const verified = searchParams.get("verified");
  if (verified === "true" || verified === "false") filter.isVerified = verified === "true";
  await dbConnect();
  const monthStart = new Date(new Date().getFullYear(), new Date().getMonth(), 1);
  const [users, total, admins, customers, verifiedCount, unverifiedCount, newThisMonth] = await Promise.all([
    User.find(filter)
      .select("_id name email role isVerified lastLogin createdAt updatedAt")
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .lean(),
    User.countDocuments(filter),
    User.countDocuments({ role: "admin" }),
    User.countDocuments({ role: "customer" }),
    User.countDocuments({ isVerified: true }),
    User.countDocuments({ isVerified: false }),
    User.countDocuments({ createdAt: { $gte: monthStart } }),
  ]);
  return NextResponse.json({ users, pagination: { page, limit, total, pages: Math.ceil(total / limit) }, stats: { admins, customers, verified: verifiedCount, unverified: unverifiedCount, newThisMonth } }, {
    headers: { "Cache-Control": "private, no-store" },
  });
}
