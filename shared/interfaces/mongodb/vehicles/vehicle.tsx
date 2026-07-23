export type VehicleType =
  | "Truck"
  | "Trailer"
  | "Van"
  | "Tanker"
  | "12 Tyre"
  | "14 Tyre"
  | "16 Tyre"
  | "18 Tyre"
  | "Other";
export type VehicleStatus = "active" | "maintenance" | "inactive";

export interface IVehicle {
  _id?: string;

  // Required fields
  registrationNumber: string;
  type: VehicleType;

  // Optional fields
  model?: string;
  status?: VehicleStatus;
  ownerName?: string;
  ownerPhone?: string;
  notes?: string;

  // Timestamps (Mongoose adds these)
  createdAt?: Date;
  updatedAt?: Date;
}
