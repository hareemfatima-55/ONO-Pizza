import mongoose from "mongoose";

const CustomerSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    phone: { type: String, required: true, unique: true }, // 03XXXXXXXXX
    passwordHash: { type: String, required: true }, // never the password itself
  },
  { timestamps: true }
);

export default mongoose.model("Customer", CustomerSchema);
