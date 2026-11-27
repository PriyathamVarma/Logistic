import { NextRequest, NextResponse } from "next/server";
import { mongoDB } from "@/shared/lib/db/mongo";
import TonnageModel from "@/shared/models/mongodb/tonnage/tonnage";
import DieselModel from "@/shared/models/mongodb/diesel/diesel";
import PaymentModel from "@/shared/models/mongodb/payments/payment";
import { resolvePeriod, toDateOnly } from "@/shared/lib/period";
import { verifyToken } from "../../utils/verifyToken";
import { success, failure } from "../../utils/responses";
import type { VehicleActivity } from "@/shared/interfaces/mongodb/vehicles/activity";


/**
 * GET /api/v1/vehicles/activity?vehicleId=&period=this-month|last-month|custom&from=&to=
 *
 * Per-vehicle trips, tonnage and diesel for the period (default: this month), plus the
 * vehicle's current pending payment balance. Without vehicleId it returns every vehicle
 * that has any activity, keyed by vehicleId.
 */
export async function GET(req: NextRequest) {
  const auth = await verifyToken(req);
  if (auth instanceof NextResponse) return auth;

  try {
    await mongoDB();

    const { searchParams } = new URL(req.url);
    const vehicleId = searchParams.get("vehicleId");
    const range = resolvePeriod(searchParams.get("period"), searchParams.get("from"), searchParams.get("to"));
    const dateMatch = { date: { $gte: range.from, $lt: range.to } };
    const vehicleMatch = vehicleId ? { vehicleId } : {};

    const [tonnage, diesel, pending] = await Promise.all([
      TonnageModel.aggregate([
        { $match: { ...dateMatch, ...vehicleMatch } },
        { $group: { _id: "$vehicleId", trips: { $sum: 1 }, tons: { $sum: "$tons" }, amount: { $sum: "$amount" } } },
      ]),
      DieselModel.aggregate([
        { $match: { ...dateMatch, ...vehicleMatch } },
        { $group: { _id: "$vehicleId", litres: { $sum: "$litres" }, cost: { $sum: "$cost" } } },
      ]),
      PaymentModel.aggregate([
        { $match: { paid: false, ...vehicleMatch } },
        { $group: { _id: "$vehicleId", pending: { $sum: "$pendingAmount" } } },
      ]),
    ]);

    const byVehicle: Record<string, VehicleActivity> = {};
    const get = (id: string) =>
      (byVehicle[id] ??= {
        vehicleId: id,
        trips: 0,
        tons: 0,
        tonnageAmount: 0,
        litres: 0,
        dieselCost: 0,
        pendingAmount: 0,
      });

    for (const row of tonnage) {
      const a = get(String(row._id));
      a.trips = row.trips || 0;
      a.tons = row.tons || 0;
      a.tonnageAmount = row.amount || 0;
    }
    for (const row of diesel) {
      const a = get(String(row._id));
      a.litres = row.litres || 0;
      a.dieselCost = row.cost || 0;
    }
    for (const row of pending) {
      get(String(row._id)).pendingAmount = row.pending || 0;
    }
    if (vehicleId) get(vehicleId);

    const lastDay = new Date(range.to);
    lastDay.setDate(lastDay.getDate() - 1);

    return NextResponse.json(
      success({
        period: { key: range.key, from: toDateOnly(range.from), to: toDateOnly(lastDay) },
        byVehicle,
      }),
    );
  } catch (err: any) {
    console.error("vehicles/activity GET:", err);
    return NextResponse.json(failure(err?.message || "Failed to load vehicle activity"), { status: 500 });
  }
}
