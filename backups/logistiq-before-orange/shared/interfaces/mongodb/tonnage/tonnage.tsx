export interface ITonnage {
  _id?: string;

  // Required fields
  vehicleId: string;
  date: Date;
  tons: number;
  rate: number;

  // Computed
  amount?: number;

  // Optional fields
  origin?: string;
  destination?: string;
  notes?: string;

  // Timestamps (Mongoose adds these)
  createdAt?: Date;
  updatedAt?: Date;
}
