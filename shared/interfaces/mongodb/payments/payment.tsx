export type PaymentDirection = "incoming" | "outgoing";
export type PaymentStatus = "pending" | "paid" | "overdue";

export interface IPayment {
  _id?: string;

  // Required fields
  direction: PaymentDirection;
  party: string;
  amount: number;
  date: Date;

  // Optional fields
  status?: PaymentStatus;
  method?: string;
  notes?: string;

  // Timestamps (Mongoose adds these)
  createdAt?: Date;
  updatedAt?: Date;
}
