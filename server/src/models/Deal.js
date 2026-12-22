import mongoose from "mongoose";

const DealSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    description: { type: String, default: "" },
    image: { type: String, default: "" },
    // Each entry is either a plain string (older deals) or
    // { name, selections: [{ label, options }] } (deals with dropdowns).
    includes: [mongoose.Schema.Types.Mixed],
    discountPrice: { type: Number, required: true },
    originalPrice: { type: Number, required: true },
    available: { type: Boolean, default: true },
  },
  { timestamps: true }
);

export default mongoose.model("Deal", DealSchema);
