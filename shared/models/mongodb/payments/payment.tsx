import mongoose, { Schema } from "mongoose";

const paymentSchema = new Schema(
  {
    direction: { type: String, enum: ["incoming", "outgoing"], required: true, index: true },
    party: { type: String, required: true, trim: true },
    amount: { type: Number, required: true },
    date: { type: Date, required: true, index: true },
    status: { type: String, enum: ["pending", "paid", "overdue"], default: "pending", index: true },
    method: { type: String, trim: true },
    notes: { type: String },
  },
  { timestamps: true },
);

const PaymentModel = mongoose.models.Payment || mongoose.model("Payment", paymentSchema);

export default PaymentModel;
