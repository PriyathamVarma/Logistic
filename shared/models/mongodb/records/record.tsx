import mongoose, { Schema } from "mongoose";

const recordSchema = new Schema(
  {
    title: { type: String, required: true, trim: true },
    category: { type: String, trim: true, index: true },
    date: { type: Date },
    description: { type: String },
    amount: { type: Number },
  },
  { timestamps: true },
);

const RecordModel = mongoose.models.Record || mongoose.model("Record", recordSchema);

export default RecordModel;
