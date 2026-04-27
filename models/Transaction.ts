import mongoose, { Schema, Document, Model, Types } from "mongoose";

export interface TransactionDocument extends Document {
  item: Types.ObjectId;
  type: "IN" | "OUT";
  quantity: number;
  date: Date;
  notes?: string;
  performedBy: Types.ObjectId;
  createdAt: Date;
}

const TransactionSchema = new Schema<TransactionDocument>(
  {
    item: { type: Schema.Types.ObjectId, ref: "Item", required: true },
    type: { type: String, enum: ["IN", "OUT"], required: true },
    quantity: { type: Number, required: true, min: 1 },
    date: { type: Date, required: true, default: Date.now },
    notes: { type: String, trim: true, default: "" },
    performedBy: { type: Schema.Types.ObjectId, ref: "User", required: true },
  },
  { timestamps: true }
);

const Transaction: Model<TransactionDocument> =
  mongoose.models.Transaction ||
  mongoose.model<TransactionDocument>("Transaction", TransactionSchema);

export default Transaction;