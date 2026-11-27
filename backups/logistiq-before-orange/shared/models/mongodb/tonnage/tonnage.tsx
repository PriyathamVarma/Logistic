import mongoose, { Schema } from "mongoose";

const tonnageSchema = new Schema(
  {
    vehicleId: { type: String, required: true, index: true },
    date: { type: Date, required: true, index: true },
    tons: { type: Number, required: true },
    rate: { type: Number, required: true },
    amount: { type: Number, required: true },
    origin: { type: String, trim: true },
    destination: { type: String, trim: true },
    notes: { type: String },
  },
  { timestamps: true },
);

const TonnageModel = mongoose.models.Tonnage || mongoose.model("Tonnage", tonnageSchema);

export default TonnageModel;
