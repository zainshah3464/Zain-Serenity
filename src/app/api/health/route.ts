import { NextResponse } from "next/server";
import mongoose from "mongoose";
import dbConnect from "@/lib/dbConnect";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  const startedAt = Date.now();
  const checkedAt = new Date().toISOString();
  try {
    await dbConnect();
    const database = mongoose.connection.db;
    if (!database) throw new Error("Database connection is unavailable.");
    await database.admin().ping();
    return NextResponse.json(
      { status: "ok", database: "connected", checkedAt, responseTimeMs: Date.now() - startedAt },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch {
    return NextResponse.json(
      { status: "degraded", database: "unavailable", checkedAt, responseTimeMs: Date.now() - startedAt },
      { status: 503, headers: { "Cache-Control": "no-store" } },
    );
  }
}
