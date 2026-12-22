import mongoose from "mongoose";

const MenuItemSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    category: { type: String, required: true },
    description: { type: String, default: "" },
    image: { type: String, default: "" },
    available: { type: Boolean, default: true },
    unavailableAt: { type: [String], default: [] }, // branch slugs
    // At least one entry: { label: "Small", price: 630 }
    variants: {
      type: [{ label: String, price: Number }],
      required: true,
      validate: {
        validator: (v) => v.length > 0,
        message: "Every item needs at least one price/variant.",
      },
    },
    // Optional "choose N of these" step, e.g. pick 4 pizza flavors
    customization: {
      type: {
        prompt: String,
        choices: [String],
        maxSelect: Number,
      },
      required: false,
      default: undefined,
    },
  },
  { timestamps: true }
);

export default mongoose.model("MenuItem", MenuItemSchema);
