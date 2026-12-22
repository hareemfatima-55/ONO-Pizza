import mongoose from "mongoose";

const PushSubscriptionSchema = new mongoose.Schema({
  role: { type: String, required: true }, // "owner" or a branch slug
  endpoint: { type: String, required: true, unique: true },
  keys: {
    p256dh: { type: String, required: true },
    auth: { type: String, required: true },
  },
});

export default mongoose.model("PushSubscription", PushSubscriptionSchema);
