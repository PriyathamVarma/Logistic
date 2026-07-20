export interface IRecord {
  _id?: string;

  // Required fields
  title: string;

  // Optional fields
  category?: string;
  date?: Date;
  description?: string;

  // Timestamps (Mongoose adds these)
  createdAt?: Date;
  updatedAt?: Date;
}
