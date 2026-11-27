import { NextRequest, NextResponse } from "next/server";
import mongoose from "mongoose";
import { mongoDB } from "@/shared/lib/db/mongo";
import PaymentModel from "@/shared/models/mongodb/payments/payment";
import VehicleModel from "@/shared/models/mongodb/vehicles/vehicle";
import { verifyToken, requireRole } from "../../utils/verifyToken";
import { success, failure } from "../../utils/responses";

type Ctx = { params: Promise<{ id: string }> };

export async function GET(req: NextRequest, { params }: Ctx) {
  const auth = await verifyToken(req);
  if (auth instanceof NextResponse) return auth;

  const { id } = await params;
  if (!mongoose.isValidObjectId(id)) {
    return NextResponse.json(failure("Invalid ID"), { status: 400 });
  }

  try {
    await mongoDB();
    const doc = await PaymentModel.findById(id).lean();
    if (!doc) return NextResponse.json(failure("Not found"), { status: 404 });
    return NextResponse.json(success(doc));
  } catch (err: any) {
    console.error("payments/[id] GET:", err);
    return NextResponse.json(failure(err?.message), { status: 500 });
  }
}

export async function PATCH(req: NextRequest, { params }: Ctx) {
  const auth = await requireRole(req, ["Admin"]);
  if (auth instanceof NextResponse) return auth;

  const { id } = await params;
  if (!mongoose.isValidObjectId(id)) {
    return NextResponse.json(failure("Invalid ID"), { status: 400 });
  }

  try {
    await mongoDB();
    const body = await req.json();

    if (body.vehicleId) {
      const vehicle = await VehicleModel.findById(body.vehicleId).select("ownerName").lean();
      if (!vehicle) {
        return NextResponse.json(failure("Selected vehicle was not found"), { status: 400 });
      }
      body.ownerName = vehicle.ownerName || "";
    }

    if (body.totalAmount !== undefined || body.dieselAmount !== undefined || body.paid !== undefined) {
      const existing = await PaymentModel.findById(id).lean<{
        totalAmount: number;
        dieselAmount: number;
        paid: boolean;
      }>();
      if (!existing) return NextResponse.json(failure("Not found"), { status: 404 });

      const totalAmount = body.totalAmount ?? existing.totalAmount;
      const dieselAmount = body.dieselAmount ?? existing.dieselAmount ?? 0;
      const paid = body.paid ?? existing.paid ?? false;

      body.payableAmount = Number(totalAmount) - Number(dieselAmount);
      body.pendingAmount = paid ? 0 : body.payableAmount;
    }

    const updated = await PaymentModel.findByIdAndUpdate(
      id,
      { $set: body },
      { new: true, runValidators: true },
    ).lean();
    if (!updated) return NextResponse.json(failure("Not found"), { status: 404 });
    return NextResponse.json(success(updated, "Payment updated"));
  } catch (err: any) {
    console.error("payments/[id] PATCH:", err);
    return NextResponse.json(failure(err?.message), { status: 500 });
  }
}

export async function DELETE(req: NextRequest, { params }: Ctx) {
  const auth = await requireRole(req, ["Admin"]);
  if (auth instanceof NextResponse) return auth;

  const { id } = await params;
  if (!mongoose.isValidObjectId(id)) {
    return NextResponse.json(failure("Invalid ID"), { status: 400 });
  }

  try {
    await mongoDB();
    const deleted = await PaymentModel.findByIdAndDelete(id).lean();
    if (!deleted) return NextResponse.json(failure("Not found"), { status: 404 });
    return NextResponse.json(success(null, "Payment deleted"));
  } catch (err: any) {
    console.error("payments/[id] DELETE:", err);
    return NextResponse.json(failure(err?.message), { status: 500 });
  }
}
