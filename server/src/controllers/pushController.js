import PushSubscription from "../models/PushSubscription.js";

export async function subscribe(req, res) {
  try {
    const { endpoint, keys } = req.body || {};
    // Upsert so the same device never creates duplicate rows
    await PushSubscription.findOneAndUpdate(
      { endpoint },
      { role: req.role, endpoint, keys },
      { upsert: true }
    );
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ message: "Failed to save subscription", error: String(error) });
  }
}
