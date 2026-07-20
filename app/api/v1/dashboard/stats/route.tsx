import { NextRequest, NextResponse } from "next/server";
import { mongoDB } from "@/shared/lib/db/mongo";
import VehicleModel from "@/shared/models/mongodb/vehicles/vehicle";
import UserModel from "@/shared/models/mongodb/users/user";
import TonnageModel from "@/shared/models/mongodb/tonnage/tonnage";
import DieselModel from "@/shared/models/mongodb/diesel/diesel";
import PaymentModel from "@/shared/models/mongodb/payments/payment";
import { verifyToken } from "../../utils/verifyToken";
import { success, failure } from "../../utils/responses";

export async function GET(req: NextRequest) {
  const auth = await verifyToken(req);
  if (auth instanceof NextResponse) return auth;

  try {
    await mongoDB();

    const monthStart = new Date();
    monthStart.setDate(1);
    monthStart.setHours(0, 0, 0, 0);

    const [
      statusCounts,
      totalCapacityAgg,
      totalVehicles,
      staffCount,
      tonnageThisMonthAgg,
      dieselThisMonthAgg,
      pendingPaymentsAgg,
    ] = await Promise.all([
      VehicleModel.aggregate([{ $group: { _id: "$status", count: { $sum: 1 } } }]),
      VehicleModel.aggregate([{ $group: { _id: null, total: { $sum: "$capacityTons" } } }]),
      VehicleModel.countDocuments(),
      UserModel.countDocuments({ active: true }),
      TonnageModel.aggregate([
        { $match: { date: { $gte: monthStart } } },
        { $group: { _id: null, total: { $sum: "$tons" } } },
      ]),
      DieselModel.aggregate([
        { $match: { date: { $gte: monthStart } } },
        { $group: { _id: null, total: { $sum: "$litres" } } },
      ]),
      PaymentModel.aggregate([
        { $match: { status: "pending" } },
        { $group: { _id: null, total: { $sum: "$amount" } } },
      ]),
    ]);

    const byStatus = { active: 0, maintenance: 0, inactive: 0 } as Record<string, number>;
    for (const row of statusCounts) {
      if (row._id && byStatus[row._id] !== undefined) byStatus[row._id] = row.count;
    }

    return NextResponse.json(
      success({
        vehicles: {
          total: totalVehicles,
          active: byStatus.active,
          maintenance: byStatus.maintenance,
          inactive: byStatus.inactive,
          totalCapacityTons: totalCapacityAgg[0]?.total || 0,
        },
        staffCount,
        tonnage: { totalThisMonth: tonnageThisMonthAgg[0]?.total || 0 },
        diesel: { totalLitresThisMonth: dieselThisMonthAgg[0]?.total || 0 },
        payments: { pendingAmount: pendingPaymentsAgg[0]?.total || 0 },
      }),
    );
  } catch (err: any) {
    console.error("dashboard/stats GET:", err);
    return NextResponse.json(failure(err?.message || "Failed to load dashboard stats"), {
      status: 500,
    });
  }
}
