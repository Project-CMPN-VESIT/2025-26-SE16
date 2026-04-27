import mongoose, { Schema, Document, Model, Types } from "mongoose";

export interface ActivityLogDocument extends Document {
  user: Types.ObjectId;
  userName: string;
  userRole: string;
  action: string;
  entity: string;
  entityId?: string;
  details: string;
  createdAt: Date;
}

const ActivityLogSchema = new Schema<ActivityLogDocument>(
  {
    user: { type: Schema.Types.ObjectId, ref: "User", required: true },
    userName: { type: String, required: true },
    userRole: { type: String, required: true },
    action: { type: String, required: true },   // e.g. CREATE, UPDATE, DELETE, LOGIN
    entity: { type: String, required: true },   // e.g. Item, Transaction, User
    entityId: { type: String },
    details: { type: String, required: true },  // human-readable description
  },
  { timestamps: true }
);

const ActivityLog: Model<ActivityLogDocument> =
  mongoose.models.ActivityLog ||
  mongoose.model<ActivityLogDocument>("ActivityLog", ActivityLogSchema);

export default ActivityLog;