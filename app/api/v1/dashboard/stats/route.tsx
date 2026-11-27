import { NextRequest, NextResponse } from "next/server";
import { mongoDB } from "@/shared/lib/db/mongo";
import VehicleModel from "@/shared/models/mongodb/vehicles/vehicle";
import UserModel from "@/shared/models/mongodb/users/user";
import TonnageModel from "@/shared/models/mongodb/tonnage/tonnage";
import DieselModel from "@/shared/models/mongodb/diesel/diesel";
import PaymentModel from "@/shared/models/mongodb/payments/payment";
import { resolvePeriod, trendMonths, toDateOnly } from "@/shared/lib/period";
import { verifyToken } from "../../utils/verifyToken";
import { success, failure } from "../../utils/responses";

/**
 * GET /api/v1/dashboard/stats?period=this-month|last-month|custom&from=YYYY-MM-DD&to=YYYY-MM-DD
 *
 * Tonnage and diesel totals cover the selected period (the `...ThisMonth` keys keep
 * their names for compatibility). Vehicles, staff and payment balances are current.
 * `trend` holds monthly tonnage revenue and diesel cost for the 6 months ending with
 * the period's last month.
 */
export async function GET(req: NextRequest) {
  const auth = await verifyToken(req);
  if (auth instanceof NextResponse) return auth;

  try {
    await mongoDB();

    const { searchParams } = new URL(req.url);
    const range = resolvePeriod(searchParams.get("period"), searchParams.get("from"), searchParams.get("to"));
    const months = trendMonths(range.to);
    const trendStart = months[0].from;
    const trendEnd = months[months.length - 1].to;
    const inRange = { $gte: range.from, $lt: range.to };

    const [
      statusCounts,
      totalVehicles,
      staffCount,
      tonnageAgg,
      dieselAgg,
      paidPaymentsAgg,
      paidByVehicleAgg,
      tonnageByVehicleAgg,
      tonnageTrend,
      dieselTrend,
    ] = await Promise.all([
      VehicleModel.aggregate([{ $group: { _id: "$status", count: { $sum: 1 } } }]),
      VehicleModel.countDocuments(),
      UserModel.countDocuments({ active: true }),
      TonnageModel.aggregate([
        { $match: { date: inRange } },
        { $group: { _id: null, tons: { $sum: "$tons" }, amount: { $sum: "$amount" }, trips: { $sum: 1 } } },
      ]),
      DieselModel.aggregate([
        { $match: { date: inRange } },
        { $group: { _id: null, litres: { $sum: "$litres" }, cost: { $sum: "$cost" } } },
      ]),
      PaymentModel.aggregate([
        { $match: { paid: true } },
        { $group: { _id: null, total: { $sum: "$payableAmount" } } },
      ]),
      PaymentModel.aggregate([
        { $match: { paid: true, date: inRange } },
        { $group: { _id: "$vehicleId", total: { $sum: "$payableAmount" } } },
      ]),
      TonnageModel.aggregate([
        { $match: { date: inRange } },
        { $group: { _id: "$vehicleId", total: { $sum: "$amount" }, lastDate: { $max: "$date" } } },
      ]),
      TonnageModel.find({ date: { $gte: trendStart, $lt: trendEnd } })
        .select("date amount tons")
        .lean<{ date: Date; amount?: number; tons?: number }[]>(),
      DieselModel.find({ date: { $gte: trendStart, $lt: trendEnd } })
        .select("date cost litres")
        .lean<{ date: Date; cost?: number; litres?: number }[]>(),
    ]);

    const byStatus = { active: 0, maintenance: 0, inactive: 0 } as Record<string, number>;
    for (const row of statusCounts) {
      if (row._id && byStatus[row._id] !== undefined) byStatus[row._id] = row.count;
    }

    const paidByVehicle = new Map(
      paidByVehicleAgg.map((row) => [String(row._id), Number(row.total) || 0]),
    );
    const vehicleIds = tonnageByVehicleAgg.map((row) => String(row._id));
    const vehicles = await VehicleModel.find({ _id: { $in: vehicleIds } })
      .select("_id registrationNumber ownerName")
      .lean();
    const vehicleById = new Map(vehicles.map((vehicle) => [String(vehicle._id), vehicle]));
    const pendingOwnerBalances = tonnageByVehicleAgg
      .map((row) => {
        const vehicleId = String(row._id);
        const amount = Math.max((Number(row.total) || 0) - (paidByVehicle.get(vehicleId) || 0), 0);
        const vehicle = vehicleById.get(vehicleId);
        return {
          vehicleId,
          registrationNumber: vehicle?.registrationNumber || "Unknown vehicle",
          ownerName: vehicle?.ownerName || "Owner not recorded",
          amount,
          date: row.lastDate,
        };
      })
      .filter((row) => row.amount > 0)
      .sort((a, b) => b.amount - a.amount);

    // Bucket by month in server time, the same way the period itself is computed.
    const trend = months.map((m) => ({
      month: toDateOnly(m.from).slice(0, 7),
      label: m.from.toLocaleDateString("en-IN", { month: "short" }),
      tonnageAmount: 0,
      tons: 0,
      dieselCost: 0,
      litres: 0,
    }));
    const indexFor = (d: Date) => months.findIndex((m) => d >= m.from && d < m.to);
    for (const t of tonnageTrend) {
      const i = indexFor(new Date(t.date));
      if (i >= 0) {
        trend[i].tonnageAmount += t.amount || 0;
        trend[i].tons += t.tons || 0;
      }
    }
    for (const d of dieselTrend) {
      const i = indexFor(new Date(d.date));
      if (i >= 0) {
        trend[i].dieselCost += d.cost || 0;
        trend[i].litres += d.litres || 0;
      }
    }

    const lastDay = new Date(range.to);
    lastDay.setDate(lastDay.getDate() - 1);

    return NextResponse.json(
      success({
        period: { key: range.key, from: toDateOnly(range.from), to: toDateOnly(lastDay) },
        vehicles: {
          total: totalVehicles,
          active: byStatus.active,
          maintenance: byStatus.maintenance,
          inactive: byStatus.inactive,
        },
        staffCount,
        tonnage: {
          totalThisMonth: tonnageAgg[0]?.tons || 0,
          amountThisMonth: tonnageAgg[0]?.amount || 0,
          trips: tonnageAgg[0]?.trips || 0,
        },
        diesel: {
          totalLitresThisMonth: dieselAgg[0]?.litres || 0,
          totalCostThisMonth: dieselAgg[0]?.cost || 0,
        },
        payments: {
          paidAmount: paidPaymentsAgg[0]?.total || 0,
          pendingAmount: pendingOwnerBalances.reduce((sum, row) => sum + row.amount, 0),
        },
        pendingOwnerBalances,
        trend,
      }),
    );
  } catch (err: any) {
    console.error("dashboard/stats GET:", err);
    return NextResponse.json(failure(err?.message || "Failed to load dashboard stats"), {
      status: 500,
    });
  }
}
