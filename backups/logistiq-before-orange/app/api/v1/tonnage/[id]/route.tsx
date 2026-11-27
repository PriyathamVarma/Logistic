import { NextRequest, NextResponse } from "next/server";
import mongoose from "mongoose";
import { mongoDB } from "@/shared/lib/db/mongo";
import TonnageModel from "@/shared/models/mongodb/tonnage/tonnage";
import { verifyToken } from "../../utils/verifyToken";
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
    const doc = await TonnageModel.findById(id).lean();
    if (!doc) return NextResponse.json(failure("Not found"), { status: 404 });
    return NextResponse.json(success(doc));
  } catch (err: any) {
    console.error("tonnage/[id] GET:", err);
    return NextResponse.json(failure(err?.message), { status: 500 });
  }
}

export async function PATCH(req: NextRequest, { params }: Ctx) {
  const auth = await verifyToken(req);
  if (auth instanceof NextResponse) return auth;

  const { id } = await params;
  if (!mongoose.isValidObjectId(id)) {
    return NextResponse.json(failure("Invalid ID"), { status: 400 });
  }

  try {
    await mongoDB();
    const body = await req.json();

    if (body.tons !== undefined || body.rate !== undefined) {
      const existing = await TonnageModel.findById(id).lean<{ tons: number; rate: number }>();
      if (!existing) return NextResponse.json(failure("Not found"), { status: 404 });
      const tons = body.tons ?? existing.tons;
      const rate = body.rate ?? existing.rate;
      body.amount = Number(tons) * Number(rate);
    }

    const updated = await TonnageModel.findByIdAndUpdate(
      id,
      { $set: body },
      { new: true, runValidators: true },
    ).lean();
    if (!updated) return NextResponse.json(failure("Not found"), { status: 404 });
    return NextResponse.json(success(updated, "Tonnage record updated"));
  } catch (err: any) {
    console.error("tonnage/[id] PATCH:", err);
    return NextResponse.json(failure(err?.message), { status: 500 });
  }
}

export async function DELETE(req: NextRequest, { params }: Ctx) {
  const auth = await verifyToken(req);
  if (auth instanceof NextResponse) return auth;

  const { id } = await params;
  if (!mongoose.isValidObjectId(id)) {
    return NextResponse.json(failure("Invalid ID"), { status: 400 });
  }

  try {
    await mongoDB();
    const deleted = await TonnageModel.findByIdAndDelete(id).lean();
    if (!deleted) return NextResponse.json(failure("Not found"), { status: 404 });
    return NextResponse.json(success(null, "Tonnage record deleted"));
  } catch (err: any) {
    console.error("tonnage/[id] DELETE:", err);
    return NextResponse.json(failure(err?.message), { status: 500 });
  }
}
