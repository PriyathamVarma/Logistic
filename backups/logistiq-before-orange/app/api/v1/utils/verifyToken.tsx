import { NextRequest, NextResponse } from "next/server";
import jwt from "jsonwebtoken";
import { failure } from "./responses";

export interface AuthTokenPayload {
  sub: string;
  email: string;
  role: "Admin" | "Staff";
}

export async function verifyToken(req: NextRequest): Promise<AuthTokenPayload | NextResponse> {
  const token = req.cookies.get("token")?.value;
  if (!token) {
    return NextResponse.json(failure("Unauthorized"), { status: 401 });
  }
  try {
    return jwt.verify(token, process.env.JWT_SECRET!) as AuthTokenPayload;
  } catch {
    return NextResponse.json(failure("Invalid or expired session"), { status: 401 });
  }
}

export async function requireRole(
  req: NextRequest,
  roles: Array<"Admin" | "Staff">,
): Promise<AuthTokenPayload | NextResponse> {
  const result = await verifyToken(req);
  if (result instanceof NextResponse) return result;

  if (!roles.includes(result.role)) {
    return NextResponse.json(failure("You do not have permission to perform this action"), {
      status: 403,
    });
  }

  return result;
}
