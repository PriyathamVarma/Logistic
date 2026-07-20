import { NextRequest, NextResponse } from "next/server";
import { mongoDB } from "@/shared/lib/db/mongo";
import VehicleModel from "@/shared/models/mongodb/vehicles/vehicle";
import { verifyToken } from "../utils/verifyToken";
import { success, failure } from "../utils/responses";

export async function GET(req: NextRequest) {
  const auth = await verifyToken(req);
  if (auth instanceof NextResponse) return auth;

  try {
    await mongoDB();

    const { searchParams } = new URL(req.url);
    const status = searchParams.get("status");
    const search = searchParams.get("search");
    const page = Number(searchParams.get("page") || "1");
    const limit = Number(searchParams.get("limit") || "20");

    const filter: Record<string, unknown> = {};
    if (status) filter.status = status;
    if (search) {
      filter.$or = [
        { registrationNumber: { $regex: search, $options: "i" } },
        { driverName: { $regex: search, $options: "i" } },
      ];
    }

    const [items, total] = await Promise.all([
      VehicleModel.find(filter)
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .lean(),
      VehicleModel.countDocuments(filter),
    ]);

    return NextResponse.json(
      success({ items, meta: { total, page, limit, totalPages: Math.ceil(total / limit) } }),
    );
  } catch (err: any) {
    console.error("vehicles GET:", err);
    return NextResponse.json(failure(err?.message || "Failed to fetch vehicles"), { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  const auth = await verifyToken(req);
  if (auth instanceof NextResponse) return auth;

  try {
    await mongoDB();
    const body = await req.json();
    const { registrationNumber, type, capacityTons } = body;

    if (!registrationNumber || !type || !capacityTons) {
      return NextResponse.json(
        failure("registrationNumber, type and capacityTons are required"),
        { status: 400 },
      );
    }

    const vehicle = await VehicleModel.create(body);
    return NextResponse.json(success(vehicle, "Vehicle created"), { status: 201 });
  } catch (err: any) {
    if (err?.code === 11000) {
      return NextResponse.json(failure("A vehicle with this registration number already exists"), {
        status: 409,
      });
    }
    console.error("vehicles POST:", err);
    return NextResponse.json(failure(err?.message || "Failed to create vehicle"), { status: 500 });
  }
}
