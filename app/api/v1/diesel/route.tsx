import { NextRequest, NextResponse } from "next/server";
import { mongoDB } from "@/shared/lib/db/mongo";
import DieselModel from "@/shared/models/mongodb/diesel/diesel";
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
      DieselModel.find(filter)
        .sort({ date: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .lean(),
      DieselModel.countDocuments(filter),
    ]);

    return NextResponse.json(
      success({ items, meta: { total, page, limit, totalPages: Math.ceil(total / limit) } }),
    );
  } catch (err: any) {
    console.error("diesel GET:", err);
    return NextResponse.json(failure(err?.message || "Failed to fetch diesel records"), {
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
    const { vehicleId, date, litres } = body;

    if (!vehicleId || !date || litres === undefined) {
      return NextResponse.json(failure("vehicleId, date and litres are required"), {
        status: 400,
      });
    }

    const record = await DieselModel.create(body);
    return NextResponse.json(success(record, "Diesel record created"), { status: 201 });
  } catch (err: any) {
    console.error("diesel POST:", err);
    return NextResponse.json(failure(err?.message || "Failed to create diesel record"), {
      status: 500,
    });
  }
}
