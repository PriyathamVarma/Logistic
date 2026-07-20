import mongoose, { Schema } from "mongoose";

const dieselSchema = new Schema(
  {
    vehicleId: { type: String, required: true, index: true },
    date: { type: Date, required: true, index: true },
    litres: { type: Number, required: true },
    cost: { type: Number },
    odometerReading: { type: Number },
    notes: { type: String },
  },
  { timestamps: true },
);

const DieselModel = mongoose.models.Diesel || mongoose.model("Diesel", dieselSchema);

export default DieselModel;
