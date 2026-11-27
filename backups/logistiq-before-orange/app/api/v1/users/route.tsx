import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { mongoDB } from "@/shared/lib/db/mongo";
import UserModel from "@/shared/models/mongodb/users/user";
import { requireRole } from "../utils/verifyToken";
import { success, failure } from "../utils/responses";

export async function GET(req: NextRequest) {
  const auth = await requireRole(req, ["Admin"]);
  if (auth instanceof NextResponse) return auth;

  try {
    await mongoDB();
    const users = await UserModel.find().select("-passwordHash").sort({ createdAt: -1 }).lean();
    return NextResponse.json(success(users));
  } catch (err: any) {
    console.error("users GET:", err);
    return NextResponse.json(failure(err?.message || "Failed to fetch users"), { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  const auth = await requireRole(req, ["Admin"]);
  if (auth instanceof NextResponse) return auth;

  try {
    await mongoDB();
    const { name, email, password, role } = await req.json();

    if (!name || !email || !password) {
      return NextResponse.json(failure("name, email and password are required"), {
        status: 400,
      });
    }

    const normalizedEmail = String(email).toLowerCase().trim();
    const exists = await UserModel.findOne({ email: normalizedEmail });
    if (exists) {
      return NextResponse.json(failure("A user with this email already exists"), { status: 409 });
    }

    const passwordHash = await bcrypt.hash(password, Number(process.env.BCRYPT_SALT_ROUNDS || 12));

    const user = await UserModel.create({
      name,
      email: normalizedEmail,
      passwordHash,
      role: role === "Admin" ? "Admin" : "Staff",
      active: true,
    });

    const safeUser = user.toObject();
    delete safeUser.passwordHash;
    return NextResponse.json(success(safeUser, "Staff account created"), { status: 201 });
  } catch (err: any) {
    console.error("users POST:", err);
    return NextResponse.json(failure(err?.message || "Failed to create user"), { status: 500 });
  }
}
