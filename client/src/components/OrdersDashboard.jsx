import { useEffect, useRef, useState } from "react";
import AnimatedNumber from "./AnimatedNumber";
import CancelOrderPanel from "./CancelOrderPanel";
import { DeleteButton, FlashChip, Spin } from "./admin/ui";
import useAdminSend from "../hooks/useAdminSend";
import useFlash from "../hooks/useFlash";
import { wait } from "../lib/motion";
import { useToastStore } from "../store/toastStore";

const statusFlow = ["received", "preparing", "ready", "delivered"];

const statusLabel = {
  received: "Received",
  preparing: "Preparing",
  ready: "On It's Way",
  delivered: "Delivered",
  cancelled: "Cancelled",
};

const statusLook = {
  received: "bg-amber-100 text-amber-900",
  preparing: "bg-sky-100 text-sky-900",
  ready: "bg-violet-100 text-violet-900",
  delivered: "bg-green-100 text-green-900",
  cancelled: "bg-red-700 text-white",
};

// Orders shown at first, and added by each press of "Show more"
const PAGE = 20;
const shortCode = (order) => String(order._id).slice(-6).toUpperCase();
const isActive = (order) => !["delivered", "cancelled"].includes(order.status);

// Four bars that fill as the order moves along
function Progress({ status }) {
  const reached = statusFlow.indexOf(status);
  return (
    <div aria-hidden="true" className="mt-3 grid grid-cols-4 gap-1">
      {statusFlow.map((step, i) => (
        <span key={step} className="h-1.5 overflow-hidden rounded-full bg-page">
          <span
            className={`block h-full origin-left rounded-full bg-green-700 transition-transform duration-500 ease-out ${
              i <= reached ? "scale-x-100" : "scale-x-0"
            }`}
          />
        </span>
      ))}
    </div>
  );
}

function nextStatus(current) {
  const index = statusFlow.indexOf(current);
  if (index === -1 || index === statusFlow.length - 1) return null;
  return statusFlow[index + 1];
}

const when = (date) =>
  new Date(date).toLocaleString("en-GB", {
    day: "numeric",
    month: "short",
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
    timeZone: "Asia/Karachi",
  });

export default function OrdersDashboard({ initialOrders, showBranchColumn }) {
  const [orders, setOrders] = useState(initialOrders);
  const [updatingId, setUpdatingId] = useState(null);
  const [cancellingId, setCancellingId] = useState(null); // asking "are you sure?"
  const [problem, setProblem] = useState(null); // { id, message }
  const [leavingId, setLeavingId] = useState(null);
  const [limit, setLimit] = useState(PAGE);
  const [flashes, flash] = useFlash();
  const send = useAdminSend();
  const toast = useToastStore((state) => state.showToast);
  // The last status seen for each order, to notice what arrives or changes
  const seen = useRef(null);
  if (seen.current === null) {
    seen.current = new Map(initialOrders.map((o) => [String(o._id), o.status]));
  }

  // Every 5 seconds, quietly re-fetch the order list
  useEffect(() => {
    const interval = setInterval(async () => {
      try {
        const res = await fetch("/api/orders");
        if (res.ok) {
          const data = await res.json();
          const arrived = data.filter((o) => !seen.current.has(String(o._id)));
          for (const order of data) {
            const id = String(order._id);
            const before = seen.current.get(id);
            if (before && before !== order.status) flash(id, "updated");
            seen.current.set(id, order.status);
          }
          arrived.forEach((o) => flash(String(o._id), "new", 12000));
          if (arrived.length === 1) {
            toast(
              `New order #${shortCode(arrived[0])} from ${arrived[0].customerName}`,
              "success",
            );
          } else if (arrived.length > 1) {
            toast(`${arrived.length} new orders`, "success");
          }
          setOrders(data);
        }
      } catch {
        // Quiet retry
      }
    }, 5000);
    return () => clearInterval(interval);
  }, [flash, toast]);

  // Sends a change to the server and shows the order as it comes back
  async function change(id, url, method, body) {
    setUpdatingId(id);
    setProblem(null);
    const res = await send(url, method, body);
    if (res.ok) {
      seen.current.set(id, res.data.status);
      setOrders((prev) => prev.map((o) => (String(o._id) === id ? res.data : o)));
      flash(id, "updated");
      toast(
        res.data.status === "cancelled"
          ? `Order #${shortCode(res.data)} cancelled`
          : `Order #${shortCode(res.data)} marked as ${statusLabel[res.data.status]}`,
        "success",
      );
    } else {
      setProblem({ id, message: res.message });
    }
    setUpdatingId(null);
  }

  function advanceStatus(order) {
    const next = nextStatus(order.status);
    const id = String(order._id);
    if (next) change(id, `/api/orders/${id}`, "PUT", { status: next });
  }

  async function cancelOrder(id, reason) {
    await change(id, `/api/orders/${id}/cancel`, "POST", { reason });
    setCancellingId(null);
  }

  async function handleDelete(order) {
    if (
      !confirm(
        "Delete this order for good? It will also disappear from the reports. " +
          "To keep a record, cancel the order instead.",
      )
    )
      return;
    const id = String(order._id);
    setUpdatingId(id);
    setProblem(null);
    const res = await send(`/api/orders/${id}`, "DELETE");
    if (res.ok) {
      setLeavingId(id);
      await wait(280);
      setOrders((prev) => prev.filter((o) => String(o._id) !== id));
      setLeavingId(null);
      toast(`Order #${shortCode(order)} deleted`, "success");
    } else {
      setProblem({ id, message: res.message });
    }
    setUpdatingId(null);
  }

  // The newest orders, plus any older one that still needs attention
  const visible = orders.filter((order, i) => i < limit || isActive(order));
  const hidden = orders.length - visible.length;
  const waiting = (status) => orders.filter((o) => o.status === status).length;

  return (
    <div className="mx-auto max-w-4xl px-6 py-10">
      <h1 className="font-display text-3xl font-extrabold text-ink">Orders</h1>

      {orders.length === 0 && (
        <p className="mt-6 font-body text-stone">
          No orders yet — once customers start ordering, they&rsquo;ll show up here.
        </p>
      )}

      {orders.length > 0 && (
        <p className="mt-4 flex flex-wrap gap-2 font-body text-xs font-semibold">
          {["received", "preparing", "ready"].map((status) => (
            <span
              key={`${status}-${waiting(status)}`}
              className={`pop-in rounded-full px-3 py-1 ${statusLook[status]}`}
            >
              <AnimatedNumber value={waiting(status)} /> {statusLabel[status]}
            </span>
          ))}
        </p>
      )}

      <div className="mt-4 space-y-3">
        {visible.map((order, index) => {
          const id = String(order._id);
          const next = nextStatus(order.status);
          const cancelled = order.status === "cancelled";
          const canCancel = !cancelled && order.status !== "delivered";
          return (
            <div
              key={id}
              data-order={id.slice(-6).toUpperCase()}
              data-flash={flashes[id]}
              data-leaving={leavingId === id || undefined}
              style={{ "--i": index }}
              className={`admin-row rounded-xl border p-4 ${
                cancelled ? "border-red-200 bg-red-50" : "border-panel-line bg-panel"
              } ${index < 6 || flashes[id] === "new" ? "row-in" : ""}`}
            >
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <p className="font-body font-semibold text-ink">
                    #{id.slice(-6).toUpperCase()} — {order.customerName}
                  </p>
                  <p className="font-body text-xs text-stone">
                    {order.phone} ·{" "}
                    {order.orderType === "delivery" ? order.address : "Pickup"}
                    {showBranchColumn && ` · ${order.branchName}`}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <FlashChip kind={flashes[id]} />
                  {order.source === "chat" && (
                    <span className="rounded-full bg-ink/10 px-3 py-1 font-body text-xs font-semibold text-ink">
                      Chat order
                    </span>
                  )}
                  <span
                    key={order.status}
                    className={`pop-in rounded-full px-3 py-1 font-body text-xs font-semibold ${statusLook[order.status]}`}
                  >
                    {cancelled && <span aria-hidden="true">✕ </span>}
                    {statusLabel[order.status]}
                  </span>
                </div>
              </div>

              {!cancelled && <Progress status={order.status} />}

              <div className="mt-3 space-y-2 border-t border-panel-line pt-3">
                {order.items.map((item, i) => (
                  <div
                    key={i}
                    className="border-b border-panel-line/30 pb-1 last:border-none"
                  >
                    <div className="flex justify-between font-body text-sm text-ink">
                      <span>
                        {item.quantity} × {item.name}
                        {item.size ? ` (${item.size})` : ""}
                        {item.customizations && item.customizations.length > 0
                          ? ` — ${item.customizations.join(", ")}`
                          : ""}
                      </span>
                      <span>Rs. {item.price * item.quantity}</span>
                    </div>

                    {/* Highlights selected deal choices for kitchen preparation */}
                    {item.selectedOptions && item.selectedOptions.length > 0 && (
                      <p className="mt-0.5 font-body text-xs font-medium text-amber pl-4">
                        ↳ {item.selectedOptions.join(" | ")}
                      </p>
                    )}
                  </div>
                ))}
              </div>

              <div className="mt-3 flex flex-wrap items-center justify-between gap-3 border-t border-panel-line pt-3">
                <span
                  className={`font-body text-sm font-semibold ${
                    cancelled ? "text-stone line-through" : "text-amber"
                  }`}
                >
                  Total: Rs. {order.totalPrice}
                </span>
                <div className="flex items-center gap-3">
                  {next && (
                    <button
                      onClick={() => advanceStatus(order)}
                      disabled={updatingId === id}
                      className="btn-hollow inline-flex items-center gap-2 rounded-full bg-ono-red px-4 py-1.5 font-body text-xs font-semibold text-white disabled:opacity-60"
                    >
                      {updatingId === id && <Spin />}
                      {updatingId === id ? "Updating..." : `Mark as ${statusLabel[next]}`}
                    </button>
                  )}
                  {order.status === "delivered" && (
                    <span className="font-body text-xs text-stone">Order complete</span>
                  )}
                  {canCancel && cancellingId !== id && (
                    <button
                      onClick={() => setCancellingId(id)}
                      disabled={updatingId === id}
                      className="rounded-full border border-red-700 px-3 py-1.5 font-body text-xs font-semibold text-red-700 hover:bg-red-700 hover:text-white disabled:opacity-50"
                    >
                      Cancel order
                    </button>
                  )}
                  <DeleteButton
                    disabled={updatingId === id}
                    onClick={() => handleDelete(order)}
                  />
                </div>
              </div>

              {cancelled && (
                <p className="mt-2 font-body text-xs text-red-800">
                  Cancelled
                  {order.cancelledBy &&
                    ` by ${order.cancelledBy === "owner" ? "the owner" : `the ${order.cancelledBy} branch`}`}
                  {order.cancelledAt && ` · ${when(order.cancelledAt)}`}
                  {order.cancelReason && ` · “${order.cancelReason}”`}
                </p>
              )}

              {canCancel && cancellingId === id && (
                <CancelOrderPanel
                  busy={updatingId === id}
                  onConfirm={(reason) => cancelOrder(id, reason)}
                  onClose={() => setCancellingId(null)}
                />
              )}

              {problem?.id === id && (
                <p role="alert" className="mt-2 font-body text-xs text-red-700">
                  {problem.message}
                </p>
              )}
            </div>
          );
        })}
      </div>

      {hidden > 0 && (
        <button
          type="button"
          onClick={() => setLimit((n) => n + PAGE)}
          className="mx-auto mt-6 block rounded-full border border-panel-line bg-panel px-6 py-2 font-body text-sm font-semibold text-ink hover:border-ono-red"
        >
          Show more orders ({hidden} older)
        </button>
      )}
    </div>
  );
}
