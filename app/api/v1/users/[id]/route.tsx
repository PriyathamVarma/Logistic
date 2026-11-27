import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import mongoose from "mongoose";
import { mongoDB } from "@/shared/lib/db/mongo";
import UserModel from "@/shared/models/mongodb/users/user";
import { requireRole } from "../../utils/verifyToken";
import { success, failure } from "../../utils/responses";

type Ctx = { params: Promise<{ id: string }> };

async function isLastActiveAdmin(userId: string) {
  const target = await UserModel.findById(userId);
  if (!target || target.role !== "Admin") return false;
  const activeAdminCount = await UserModel.countDocuments({ role: "Admin", active: true });
  return activeAdminCount <= 1;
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
    const updates: Record<string, unknown> = {};
    if (body.name !== undefined) updates.name = body.name;
    if (body.email !== undefined) {
      const email = String(body.email).toLowerCase().trim();
      if (!email) return NextResponse.json(failure("Email is required"), { status: 400 });
      const existing = await UserModel.findOne({ email, _id: { $ne: id } });
      if (existing) return NextResponse.json(failure("A user with this email already exists"), { status: 409 });
      updates.email = email;
    }
    if (body.password !== undefined && String(body.password).trim()) {
      if (String(body.password).length < 8) {
        return NextResponse.json(failure("Password must be at least 8 characters"), { status: 400 });
      }
      updates.passwordHash = await bcrypt.hash(
        String(body.password),
        Number(process.env.BCRYPT_SALT_ROUNDS || 12),
      );
    }
    if (body.role !== undefined) updates.role = body.role === "Admin" ? "Admin" : "Staff";
    if (body.active !== undefined) updates.active = Boolean(body.active);

    const demotingOrDeactivatingSelf =
      id === auth.sub &&
      ((updates.role && updates.role !== "Admin") || updates.active === false);

    if (demotingOrDeactivatingSelf && (await isLastActiveAdmin(id))) {
      return NextResponse.json(
        failure("Cannot remove Admin access from the only remaining Admin account"),
        { status: 400 },
      );
    }

    const updated = await UserModel.findByIdAndUpdate(id, { $set: updates }, { new: true })
      .select("-passwordHash")
      .lean();
    if (!updated) return NextResponse.json(failure("Not found"), { status: 404 });
    return NextResponse.json(success(updated, "User updated"));
  } catch (err: any) {
    console.error("users/[id] PATCH:", err);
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

  if (id === auth.sub) {
    return NextResponse.json(failure("You cannot delete your own account"), { status: 400 });
  }

  try {
    await mongoDB();
    if (await isLastActiveAdmin(id)) {
      return NextResponse.json(failure("Cannot delete the only remaining Admin account"), {
        status: 400,
      });
    }

    const deleted = await UserModel.findByIdAndDelete(id).lean();
    if (!deleted) return NextResponse.json(failure("Not found"), { status: 404 });
    return NextResponse.json(success(null, "User deleted"));
  } catch (err: any) {
    console.error("users/[id] DELETE:", err);
    return NextResponse.json(failure(err?.message), { status: 500 });
  }
}
