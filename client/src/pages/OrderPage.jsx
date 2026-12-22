import { useParams } from "react-router-dom";
import OrderStatusTracker from "../components/OrderStatusTracker";
import Spinner from "../components/Spinner";
import ErrorMessage from "../components/ErrorMessage";
import NotFound from "./NotFound";
import CancelledNotice from "../components/CancelledNotice";
import useLiveOrder from "../hooks/useLiveOrder";

export default function OrderPage() {
  const { id } = useParams();
  const { data: order, error } = useLiveOrder(id);

  if (error) {
    // A malformed id gives 500 from the API; treat it like a missing order
    return [404, 500].includes(error.status) ? (
      <NotFound />
    ) : (
      <ErrorMessage message={error.message} />
    );
  }
  if (!order) return <Spinner text="Loading your order..." />;

  const number = order._id.slice(-6).toUpperCase();
  const cancelled = order.status === "cancelled";

  return (
    <main className="mx-auto min-h-screen max-w-2xl px-6 py-10">
      <p
        className={`font-body text-sm font-semibold uppercase tracking-wide ${
          cancelled ? "text-red-700" : "text-amber"
        }`}
      >
        {cancelled ? "Order Cancelled" : "Order Confirmed"}
      </p>
      <h1 className="mt-1 font-display text-3xl font-extrabold text-ink">
        {cancelled ? "Sorry" : "Thanks"}, {order.customerName}
        {cancelled ? "" : "!"}
      </h1>
      <p className="mt-2 font-body text-stone">
        {cancelled
          ? `Order #${number} will not be ${order.orderType === "delivery" ? "delivered" : "prepared"}.`
          : `Order #${number} — we’ll have it ${
              order.orderType === "delivery" ? "on its way" : "ready for pickup"
            } soon.`}
      </p>

      {/* This part updates live every 5 seconds */}
      {cancelled ? (
        <CancelledNotice order={order} />
      ) : (
        <OrderStatusTracker status={order.status} />
      )}

      {/* ---- Order details ---- */}
      <div className="mt-10 rounded-2xl border border-panel-line bg-panel p-4">
        <h2 className="font-body text-sm font-semibold uppercase tracking-wide text-amber">
          Order Details
        </h2>
        <div className="mt-3 space-y-3">
          {order.items.map((item, i) => (
            <div key={i} className="border-b border-panel-line/40 pb-2 last:border-none">
              <div className="flex justify-between gap-3 font-body text-sm text-ink">
                <span>
                  {item.quantity} × {item.name}
                  {item.size ? ` (${item.size})` : ""}
                  {item.customizations && item.customizations.length > 0
                    ? ` — ${item.customizations.join(", ")}`
                    : ""}
                </span>
                <span>Rs. {item.price * item.quantity}</span>
              </div>

              {/* Renders deal flavor / drink selections */}
              {item.selectedOptions && item.selectedOptions.length > 0 && (
                <p className="mt-0.5 font-body text-xs text-stone pl-4">
                  {item.selectedOptions.join(" • ")}
                </p>
              )}
            </div>
          ))}
        </div>
        <div className="mt-3 flex justify-between gap-3 border-t border-panel-line pt-3 font-body font-semibold text-ink">
          <span>Total</span>
          <span className={cancelled ? "text-stone line-through" : "text-amber"}>
            Rs. {order.totalPrice}
          </span>
        </div>
        <p className="mt-3 font-body text-sm text-stone">
          {order.orderType === "delivery"
            ? `${cancelled ? "Delivery address" : "Delivering to"}: ${order.address}`
            : "Pickup in-store"}
        </p>
      </div>

      {!cancelled && (
        <p className="mt-6 text-center font-body text-xs text-stone">
          This page updates automatically — no need to refresh.
        </p>
      )}
    </main>
  );
}
