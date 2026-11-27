export type UserRole = "Admin" | "Staff";

export interface IUser {
  _id?: string;

  // Required fields
  name: string;
  email: string;
  passwordHash: string;
  role: UserRole;

  // Optional fields
  active?: boolean;

  // Timestamps (Mongoose adds these)
  createdAt?: Date;
  updatedAt?: Date;
}
