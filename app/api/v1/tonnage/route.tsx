import { NextRequest, NextResponse } from "next/server";
import { mongoDB } from "@/shared/lib/db/mongo";
import TonnageModel from "@/shared/models/mongodb/tonnage/tonnage";
import { verifyToken } from "../utils/verifyToken";
import { success, failure } from "../utils/responses";

export async function GET(req: NextRequest) {
  const auth = await verifyToken(req);
  if (auth instanceof NextResponse) return auth;

  try {
    await mongoDB();

    const { searchParams } = new URL(req.url);
    const vehicleId = searchParams.get("vehicleId");
    const page = Number(searchParams.get("page") || "1");
    const limit = Number(searchParams.get("limit") || "20");

    const filter: Record<string, unknown> = {};
    if (vehicleId) filter.vehicleId = vehicleId;

    const [items, total] = await Promise.all([
      TonnageModel.find(filter)
        .sort({ date: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .lean(),
      TonnageModel.countDocuments(filter),
    ]);

    return NextResponse.json(
      success({ items, meta: { total, page, limit, totalPages: Math.ceil(total / limit) } }),
    );
  } catch (err: any) {
    console.error("tonnage GET:", err);
    return NextResponse.json(failure(err?.message || "Failed to fetch tonnage records"), {
      status: 500,
    });
  }
}

export async function POST(req: NextRequest) {
  const auth = await verifyToken(req);
  if (auth instanceof NextResponse) return auth;

  try {
    await mongoDB();
    const body = await req.json();
    const { vehicleId, date, tons, rate } = body;

    if (!vehicleId || !date || tons === undefined || rate === undefined) {
      return NextResponse.json(failure("vehicleId, date, tons and rate are required"), {
        status: 400,
      });
    }

    const record = await TonnageModel.create({ ...body, amount: Number(tons) * Number(rate) });
    return NextResponse.json(success(record, "Tonnage record created"), { status: 201 });
  } catch (err: any) {
    console.error("tonnage POST:", err);
    return NextResponse.json(failure(err?.message || "Failed to create tonnage record"), {
      status: 500,
    });
  }
}
