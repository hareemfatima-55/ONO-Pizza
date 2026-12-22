import webpush from "web-push";
import PushSubscription from "../models/PushSubscription.js";

let configured = false;

function ensureConfigured() {
  if (configured) return;
  webpush.setVapidDetails(
    "mailto:admin@example.com",
    process.env.VAPID_PUBLIC_KEY,
    process.env.VAPID_PRIVATE_KEY
  );
  configured = true;
}

// Notifies every device subscribed for this branch, plus the owner.
export async function notifyNewOrder(branchSlug, branchName) {
  ensureConfigured();

  const subscriptions = await PushSubscription.find({
    role: { $in: [branchSlug, "owner"] },
  });

  const payload = JSON.stringify({
    title: "New order received",
    body: `A new order just came in at ${branchName}.`,
    url: "/admin/orders",
  });

  await Promise.all(
    subscriptions.map(async (sub) => {
      try {
        await webpush.sendNotification(
          {
            endpoint: sub.endpoint,
            keys: { p256dh: sub.keys.p256dh, auth: sub.keys.auth },
          },
          payload
        );
      } catch (error) {
        // Stale subscription: remove it
        if (error?.statusCode === 404 || error?.statusCode === 410) {
          await PushSubscription.deleteOne({ endpoint: sub.endpoint });
        }
      }
    })
  );
}
