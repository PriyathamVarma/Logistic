export interface IDiesel {
  _id?: string;

  // Required fields
  vehicleId: string;
  date: Date;

  // Optional fields
  litres?: number;
  cost?: number;
  odometerReading?: number;
  notes?: string;

  // Timestamps (Mongoose adds these)
  createdAt?: Date;
  updatedAt?: Date;
}
