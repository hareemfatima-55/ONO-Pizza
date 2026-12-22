import mongoose from "mongoose";

// Items are a snapshot of price at the time of ordering, so later menu
// changes never alter past orders.
const OrderSchema = new mongoose.Schema(
  {
    items: [
      {
        menuItemId: { type: String },
        dealId: { type: String },
        variantLabel: { type: String },
        name: { type: String, required: true },
        size: { type: String },
        customizations: { type: [String], default: undefined },
        selectedOptions: { type: [String], default: undefined },
        price: { type: Number, required: true },
        quantity: { type: Number, required: true },
      },
    ],
    // Which account placed the order
    customer: { type: mongoose.Schema.Types.ObjectId, ref: "Customer" },
    totalPrice: { type: Number, required: true },
    orderType: { type: String, enum: ["pickup", "delivery"], required: true },
    customerName: { type: String, required: true },
    phone: { type: String, required: true },
    address: { type: String },
    branch: { type: String, required: true }, // branch slug
    branchName: { type: String, required: true },
    // Where the order came from: the website checkout or the chat bot
    source: { type: String, enum: ["web", "chat"], default: "web" },
    // For chat orders: which Chatwoot conversation it came from ("accountId-conversationId"),
    // so the customer can be told when the owner accepts or rejects the order
    chatConversation: { type: String },
    status: {
      type: String,
      enum: ["received", "preparing", "ready", "delivered", "cancelled"],
      default: "received",
    },
    // Filled in when an admin cancels the order
    cancelledAt: { type: Date },
    cancelledBy: { type: String }, // "owner" or a branch slug
    cancelReason: { type: String, maxlength: 200 },
  },
  { timestamps: true },
);

// Keeps the order list and the reports quick as orders pile up
OrderSchema.index({ createdAt: -1 });
OrderSchema.index({ branch: 1, createdAt: -1 });

export default mongoose.model("Order", OrderSchema);
