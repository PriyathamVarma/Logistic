export interface IRecord {
  _id?: string;

  // Required fields
  title: string;

  // Optional fields
  category?: string;
  date?: Date;
  description?: string;
  amount?: number;

  // Timestamps (Mongoose adds these)
  createdAt?: Date;
  updatedAt?: Date;
}
