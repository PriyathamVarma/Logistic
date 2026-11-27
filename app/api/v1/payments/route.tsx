import { NextRequest, NextResponse } from "next/server";
import { mongoDB } from "@/shared/lib/db/mongo";
import PaymentModel from "@/shared/models/mongodb/payments/payment";
import VehicleModel from "@/shared/models/mongodb/vehicles/vehicle";
import { verifyToken, requireRole } from "../utils/verifyToken";
import { success, failure } from "../utils/responses";

// Any logged-in staff member can view payments.
export async function GET(req: NextRequest) {
  const auth = await verifyToken(req);
  if (auth instanceof NextResponse) return auth;

  try {
    await mongoDB();

    const { searchParams } = new URL(req.url);
    const vehicleId = searchParams.get("vehicleId");
    const paid = searchParams.get("paid");
    const page = Number(searchParams.get("page") || "1");
    const limit = Number(searchParams.get("limit") || "20");

    const filter: Record<string, unknown> = {};
    if (vehicleId) filter.vehicleId = vehicleId;
    if (paid === "true") filter.paid = true;
    if (paid === "false") filter.paid = false;

    const [items, total] = await Promise.all([
      PaymentModel.find(filter)
        .sort({ date: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .lean(),
      PaymentModel.countDocuments(filter),
    ]);

    return NextResponse.json(
      success({ items, meta: { total, page, limit, totalPages: Math.ceil(total / limit) } }),
    );
  } catch (err: any) {
    console.error("payments GET:", err);
    return NextResponse.json(failure(err?.message || "Failed to fetch payments"), {
      status: 500,
    });
  }
}

// Only Admins can record financial entries.
export async function POST(req: NextRequest) {
  const auth = await requireRole(req, ["Admin"]);
  if (auth instanceof NextResponse) return auth;

  try {
    await mongoDB();
    const body = await req.json();
    const { vehicleId, totalAmount, date, description } = body;

    if (!vehicleId || totalAmount === undefined || !date || !description) {
      return NextResponse.json(
        failure("vehicleId, totalAmount, date and description are required"),
        { status: 400 },
      );
    }

    const dieselAmount = Number(body.dieselAmount) || 0;
    const payableAmount = Number(totalAmount) - dieselAmount;
    const paid = Boolean(body.paid);
    const vehicle = await VehicleModel.findById(vehicleId).select("ownerName").lean();
    if (!vehicle) {
      return NextResponse.json(failure("Selected vehicle was not found"), { status: 400 });
    }

    const record = await PaymentModel.create({
      ...body,
      ownerName: vehicle.ownerName || "",
      dieselAmount,
      payableAmount,
      paid,
      pendingAmount: paid ? 0 : payableAmount,
    });
    return NextResponse.json(success(record, "Payment recorded"), { status: 201 });
  } catch (err: any) {
    console.error("payments POST:", err);
    return NextResponse.json(failure(err?.message || "Failed to record payment"), {
      status: 500,
    });
  }
}
