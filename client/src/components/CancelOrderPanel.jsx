import { useState } from "react";
import { motion } from "motion/react";
import { Spin } from "./admin/ui";

const reasons = [
  "An item is out of stock",
  "We couldn't reach you by phone",
  "Cancelled at your request",
  "The branch can't deliver this order right now",
];

// The "are you sure?" step shown under an order
export default function CancelOrderPanel({ busy, onConfirm, onClose }) {
  const [reason, setReason] = useState("");

  return (
    <motion.form
      initial={{ opacity: 0, y: -6 }}
      animate={{ opacity: 1, y: 0 }}
      onSubmit={(e) => {
        e.preventDefault();
        onConfirm(reason);
      }}
      aria-label="Cancel this order"
      className="mt-3 rounded-lg border border-red-200 bg-red-50 p-3"
    >
      <p className="font-body text-sm font-semibold text-ink">
        Cancel this order? The customer will see it straight away, and it can&rsquo;t be
        undone.
      </p>
      <p className="mt-2 font-body text-xs text-stone">
        Reason (optional, shown to the customer)
      </p>
      <div className="mt-1 flex flex-wrap gap-2">
        {reasons.map((text) => (
          <button
            key={text}
            type="button"
            aria-pressed={reason === text}
            onClick={() => setReason(reason === text ? "" : text)}
            className={`rounded-full border px-3 py-1 font-body text-xs ${
              reason === text
                ? "border-red-700 bg-red-700 text-white"
                : "border-panel-line bg-panel text-ink hover:border-red-700"
            }`}
          >
            {text}
          </button>
        ))}
      </div>
      <input
        value={reason}
        onChange={(e) => setReason(e.target.value)}
        maxLength={200}
        aria-label="Reason for cancelling"
        placeholder="Or type your own reason"
        className="admin-input mt-2 w-full rounded-lg border border-panel-line bg-panel px-3 py-2 font-body text-sm text-ink outline-none"
      />
      <div className="mt-3 flex flex-wrap gap-2">
        <button
          type="submit"
          disabled={busy}
          className="btn-hollow rounded-full bg-red-700 px-4 py-1.5 font-body text-xs font-semibold text-white [--btn-color:#b91c1c] disabled:opacity-50"
        >
          {busy && <Spin className="mr-2 align-[-2px]" />}
          {busy ? "Cancelling..." : "Yes, cancel the order"}
        </button>
        <button
          type="button"
          onClick={onClose}
          disabled={busy}
          className="rounded-full border border-panel-line bg-panel px-4 py-1.5 font-body text-xs font-semibold text-ink hover:border-ink"
        >
          Keep the order
        </button>
      </div>
    </motion.form>
  );
}
