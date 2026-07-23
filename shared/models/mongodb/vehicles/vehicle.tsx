import mongoose, { Schema } from "mongoose";

const vehicleSchema = new Schema(
  {
    registrationNumber: { type: String, required: true, trim: true, uppercase: true, unique: true },
    type: {
      type: String,
      enum: ["Truck", "Trailer", "Van", "Tanker", "12 Tyre", "14 Tyre", "16 Tyre", "18 Tyre", "Other"],
      required: true,
    },
    model: { type: String, trim: true },
    status: {
      type: String,
      enum: ["active", "maintenance", "inactive"],
      default: "active",
      index: true,
    },
    ownerName: { type: String, trim: true },
    ownerPhone: { type: String, trim: true },
    notes: { type: String },
  },
  { timestamps: true },
);

vehicleSchema.index({ registrationNumber: "text", ownerName: "text" });

const VehicleModel = mongoose.models.Vehicle || mongoose.model("Vehicle", vehicleSchema);

export default VehicleModel;
