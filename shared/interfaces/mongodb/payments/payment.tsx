export interface IPayment {
  _id?: string;

  // Required fields
  vehicleId: string;
  ownerName?: string;
  totalAmount: number;
  date: Date;
  description: string;

  // Optional input fields
  dieselAmount?: number;
  referenceNumber?: string;
  method?: string;
  paid?: boolean;

  // Computed
  payableAmount?: number;
  pendingAmount?: number;

  // Timestamps (Mongoose adds these)
  createdAt?: Date;
  updatedAt?: Date;
}
