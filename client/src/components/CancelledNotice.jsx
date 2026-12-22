import { Link } from "react-router-dom";
import { motion } from "motion/react";
import useFetch from "../hooks/useFetch";

// What the customer sees in place of the progress steps
export default function CancelledNotice({ order }) {
  const branches = useFetch("/api/branches");
  const branch = branches.data?.find((b) => b.slug === order.branch);

  return (
    <motion.div
      role="status"
      initial={{ opacity: 0, scale: 0.96 }}
      animate={{ opacity: 1, scale: 1 }}
      className="mt-8 rounded-2xl border-2 border-red-700 bg-red-50 p-5 text-center"
    >
      <motion.span
        aria-hidden="true"
        initial={{ scale: 0, rotate: -90 }}
        animate={{ scale: 1, rotate: 0 }}
        transition={{ type: "spring", stiffness: 260, damping: 16, delay: 0.15 }}
        className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-red-700 text-2xl font-bold text-white"
      >
        ✕
      </motion.span>
      <p className="mt-3 font-display text-2xl font-extrabold text-red-800">
        This order has been cancelled
      </p>
      {order.cancelReason && (
        <p className="mt-2 font-body text-sm text-ink">Reason: {order.cancelReason}</p>
      )}
      {order.cancelledAt && (
        <p className="mt-1 font-body text-xs text-stone">
          {new Date(order.cancelledAt).toLocaleString("en-GB", {
            day: "numeric",
            month: "short",
            hour: "numeric",
            minute: "2-digit",
            hour12: true,
            timeZone: "Asia/Karachi",
          })}
        </p>
      )}
      {branch && (
        <p className="mt-3 font-body text-sm text-ink">
          Questions? Call {branch.name}:{" "}
          <a
            href={`tel:${branch.phone.replace(/[^\d+]/g, "")}`}
            className="font-semibold text-ono-red underline"
          >
            {branch.phone}
          </a>
        </p>
      )}
      <Link
        to="/#menu"
        className="btn-hollow mt-4 inline-block rounded-full bg-ono-red px-6 py-2.5 font-body text-sm font-bold text-white shadow-md"
      >
        Order again
      </Link>
    </motion.div>
  );
}
