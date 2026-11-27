import mongoose, { Schema } from "mongoose";

const paymentSchema = new Schema(
  {
    vehicleId: { type: String, required: true, index: true },
    ownerName: { type: String, trim: true },
    totalAmount: { type: Number, required: true },
    dieselAmount: { type: Number, default: 0 },
    payableAmount: { type: Number, required: true },
    paid: { type: Boolean, default: false, index: true },
    pendingAmount: { type: Number, required: true },
    date: { type: Date, required: true, index: true },
    referenceNumber: { type: String, trim: true },
    description: { type: String, required: true },
    method: { type: String, trim: true },
  },
  { timestamps: true },
);

const PaymentModel = mongoose.models.Payment || mongoose.model("Payment", paymentSchema);

export default PaymentModel;
