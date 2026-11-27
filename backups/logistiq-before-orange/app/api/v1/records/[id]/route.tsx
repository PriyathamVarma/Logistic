import { NextRequest, NextResponse } from "next/server";
import mongoose from "mongoose";
import { mongoDB } from "@/shared/lib/db/mongo";
import RecordModel from "@/shared/models/mongodb/records/record";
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
    const doc = await RecordModel.findById(id).lean();
    if (!doc) return NextResponse.json(failure("Not found"), { status: 404 });
    return NextResponse.json(success(doc));
  } catch (err: any) {
    console.error("records/[id] GET:", err);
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
    const updated = await RecordModel.findByIdAndUpdate(
      id,
      { $set: body },
      { new: true, runValidators: true },
    ).lean();
    if (!updated) return NextResponse.json(failure("Not found"), { status: 404 });
    return NextResponse.json(success(updated, "Record updated"));
  } catch (err: any) {
    console.error("records/[id] PATCH:", err);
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
    const deleted = await RecordModel.findByIdAndDelete(id).lean();
    if (!deleted) return NextResponse.json(failure("Not found"), { status: 404 });
    return NextResponse.json(success(null, "Record deleted"));
  } catch (err: any) {
    console.error("records/[id] DELETE:", err);
    return NextResponse.json(failure(err?.message), { status: 500 });
  }
}
