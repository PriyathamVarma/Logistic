export type VehicleType = "Truck" | "Trailer" | "Van" | "Tanker" | "Other";
export type VehicleStatus = "active" | "maintenance" | "inactive";
export type VehicleOwnership = "owned" | "leased";

export interface IVehicle {
  _id?: string;

  // Required fields
  registrationNumber: string;
  type: VehicleType;
  capacityTons: number;

  // Optional fields
  model?: string;
  status?: VehicleStatus;
  ownership?: VehicleOwnership;
  driverName?: string;
  driverPhone?: string;
  notes?: string;

  // Timestamps (Mongoose adds these)
  createdAt?: Date;
  updatedAt?: Date;
}
