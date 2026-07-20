import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { mongoDB } from "@/shared/lib/db/mongo";
import UserModel from "@/shared/models/mongodb/users/user";
import { success, failure } from "../../utils/responses";

export async function POST(req: NextRequest) {
  try {
    await mongoDB();
    const { email, password } = await req.json();

    if (!email || !password) {
      return NextResponse.json(failure("Email and password are required"), { status: 400 });
    }

    const user = await UserModel.findOne({ email: String(email).toLowerCase().trim() });
    if (!user || !user.active) {
      return NextResponse.json(failure("Invalid email or password"), { status: 401 });
    }

    const match = await bcrypt.compare(password, user.passwordHash);
    if (!match) {
      return NextResponse.json(failure("Invalid email or password"), { status: 401 });
    }

    const token = jwt.sign(
      { sub: user._id.toString(), email: user.email, role: user.role },
      process.env.JWT_SECRET!,
      { expiresIn: (process.env.JWT_EXPIRES_IN || "7d") as any },
    );

    const res = NextResponse.json(
      success(
        { id: user._id, name: user.name, email: user.email, role: user.role },
        "Welcome back!",
      ),
    );

    res.cookies.set({
      name: "token",
      value: token,
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 60 * 60 * 24 * 7,
    });

    return res;
  } catch (err: any) {
    console.error("auth/login POST:", err);
    return NextResponse.json(failure(err?.message || "Failed to log in"), { status: 500 });
  }
}
