/** Per-vehicle totals for a period, from GET /api/v1/vehicles/activity. */
export interface VehicleActivity {
  vehicleId: string;
  trips: number;
  tons: number;
  tonnageAmount: number;
  litres: number;
  dieselCost: number;
  pendingAmount: number;
}
