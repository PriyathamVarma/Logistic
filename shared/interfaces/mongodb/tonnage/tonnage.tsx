export interface ITonnage {
  _id?: string;

  // Required fields
  vehicleId: string;
  date: Date;
  tons: number;

  // Optional fields
  origin?: string;
  destination?: string;
  notes?: string;

  // Timestamps (Mongoose adds these)
  createdAt?: Date;
  updatedAt?: Date;
}
