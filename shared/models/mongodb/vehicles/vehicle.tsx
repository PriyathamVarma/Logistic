import mongoose, { Schema } from "mongoose";

const vehicleSchema = new Schema(
  {
    registrationNumber: { type: String, required: true, trim: true, uppercase: true, unique: true },
    type: {
      type: String,
      enum: ["Truck", "Trailer", "Van", "Tanker", "Other"],
      required: true,
    },
    capacityTons: { type: Number, required: true },
    model: { type: String, trim: true },
    status: {
      type: String,
      enum: ["active", "maintenance", "inactive"],
      default: "active",
      index: true,
    },
    ownership: { type: String, enum: ["owned", "leased"], default: "owned" },
    driverName: { type: String, trim: true },
    driverPhone: { type: String, trim: true },
    notes: { type: String },
  },
  { timestamps: true },
);

vehicleSchema.index({ registrationNumber: "text", driverName: "text" });

const VehicleModel = mongoose.models.Vehicle || mongoose.model("Vehicle", vehicleSchema);

export default VehicleModel;
