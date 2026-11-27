import { NextRequest, NextResponse } from "next/server";
import { mongoDB } from "@/shared/lib/db/mongo";
import RecordModel from "@/shared/models/mongodb/records/record";
import { verifyToken } from "../utils/verifyToken";
import { success, failure } from "../utils/responses";

export async function GET(req: NextRequest) {
  const auth = await verifyToken(req);
  if (auth instanceof NextResponse) return auth;

  try {
    await mongoDB();

    const { searchParams } = new URL(req.url);
    const category = searchParams.get("category");
    const page = Number(searchParams.get("page") || "1");
    const limit = Number(searchParams.get("limit") || "20");

    const filter: Record<string, unknown> = {};
    if (category) filter.category = category;

    const [items, total] = await Promise.all([
      RecordModel.find(filter)
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .lean(),
      RecordModel.countDocuments(filter),
    ]);

    return NextResponse.json(
      success({ items, meta: { total, page, limit, totalPages: Math.ceil(total / limit) } }),
    );
  } catch (err: any) {
    console.error("records GET:", err);
    return NextResponse.json(failure(err?.message || "Failed to fetch records"), { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  const auth = await verifyToken(req);
  if (auth instanceof NextResponse) return auth;

  try {
    await mongoDB();
    const body = await req.json();
    const { title } = body;

    if (!title) {
      return NextResponse.json(failure("title is required"), { status: 400 });
    }

    const record = await RecordModel.create(body);
    return NextResponse.json(success(record, "Record created"), { status: 201 });
  } catch (err: any) {
    console.error("records POST:", err);
    return NextResponse.json(failure(err?.message || "Failed to create record"), { status: 500 });
  }
}
