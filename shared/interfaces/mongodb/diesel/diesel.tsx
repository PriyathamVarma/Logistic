export interface IDiesel {
  _id?: string;

  // Required fields
  vehicleId: string;
  date: Date;
  litres: number;

  // Optional fields
  cost?: number;
  odometerReading?: number;
  notes?: string;

  // Timestamps (Mongoose adds these)
  createdAt?: Date;
  updatedAt?: Date;
}
