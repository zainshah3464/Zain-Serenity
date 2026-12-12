import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import dbConnect from "@/lib/dbConnect";
import EmailLog from "@/models/EmailLog";

function escapeRegex(value: string) {
  return value.split("").map((char) => ".+?^$|(){}[]\\".includes(char) ? "\\" + char : char).join("");
}

export async function GET(request: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user || session.user.role !== "admin") return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { searchParams } = new URL(request.url);
  const page = Math.max(1, Number(searchParams.get("page")) || 1);
  const limit = Math.min(100, Math.max(10, Number(searchParams.get("limit")) || 25));
  const status = searchParams.get("status") || "all";
  const q = (searchParams.get("q") || "").trim().slice(0, 100);
  const filter: Record<string, unknown> = {};
  if (["sent", "failed", "sending"].includes(status)) filter.status = status;
  if (q) {
    const safe = escapeRegex(q);
    filter.$or = [{ subject: { $regex: safe, $options: "i" } }, { recipients: { $regex: safe, $options: "i" } }];
  }
  await dbConnect();
  const [logs, total, counts] = await Promise.all([
    EmailLog.find(filter).select("-__v").sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit).lean(),
    EmailLog.countDocuments(filter),
    EmailLog.aggregate([{ $group: { _id: "$status", count: { $sum: 1 } } }]),
  ]);
  return NextResponse.json({ logs, total, page, pages: Math.max(1, Math.ceil(total / limit)), counts: Object.fromEntries(counts.map((item) => [item._id, item.count])) }, { headers: { "Cache-Control": "no-store" } });
}
