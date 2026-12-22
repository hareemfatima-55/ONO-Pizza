import mongoose from "mongoose";

const BranchSchema = new mongoose.Schema({
  name: { type: String, required: true },
  slug: { type: String, required: true, unique: true }, // e.g. "lahore"
  address: { type: String, required: true },
  phone: { type: String, required: true },
  lat: { type: Number, required: true },
  lng: { type: Number, required: true },
  openTime: { type: String, default: "16:00" }, // "HH:mm", 24-hour
  closeTime: { type: String, default: "04:00" }, // can wrap past midnight
});

export default mongoose.model("Branch", BranchSchema);
