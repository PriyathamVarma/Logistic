import { NextRequest, NextResponse } from "next/server";
import { mongoDB } from "@/shared/lib/db/mongo";
import UserModel from "@/shared/models/mongodb/users/user";
import { verifyToken } from "../../utils/verifyToken";
import { success, failure } from "../../utils/responses";

export async function GET(req: NextRequest) {
  const result = await verifyToken(req);
  if (result instanceof NextResponse) return result;

  try {
    await mongoDB();
    const user = await UserModel.findById(result.sub).select("-passwordHash").lean<any>();
    if (!user || !user.active) {
      return NextResponse.json(failure("User not found"), { status: 404 });
    }
    return NextResponse.json(success({ ...user, id: user._id }));
  } catch (err: any) {
    console.error("auth/me GET:", err);
    return NextResponse.json(failure(err?.message || "Failed to fetch session"), { status: 500 });
  }
}
