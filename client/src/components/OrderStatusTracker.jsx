import { motion } from "motion/react";

const statusSteps = [
  { key: "received", label: "Received" },
  { key: "preparing", label: "Preparing" },
  { key: "ready", label: "On it's Way" },
  { key: "delivered", label: "Delivered" },
];

export default function OrderStatusTracker({ status }) {
  const currentStepIndex = statusSteps.findIndex((s) => s.key === status);

  return (
    <div className="mt-8 flex items-center justify-between">
      {statusSteps.map((step, index) => (
        <div key={step.key} className="flex flex-1 items-center">
          <div className="flex flex-col items-center">
            <div
              className={`relative flex h-8 w-8 items-center justify-center rounded-full font-body text-xs font-bold transition-colors duration-500 ${
                index <= currentStepIndex
                  ? "bg-ono-red text-white"
                  : "border border-panel-line bg-panel text-stone"
              }`}
            >
              {/* Ripple around the step the order is on now */}
              {index === currentStepIndex && status !== "delivered" && (
                <motion.span
                  aria-hidden="true"
                  className="absolute inset-0 rounded-full border-2 border-ono-red"
                  animate={{ scale: [1, 1.8], opacity: [0.8, 0] }}
                  transition={{ duration: 1.4, repeat: Infinity, ease: "easeOut" }}
                />
              )}
              {index < currentStepIndex ? "✓" : index + 1}
            </div>
            <span
              className={`mt-2 font-body text-xs ${
                index <= currentStepIndex ? "text-ink" : "text-stone"
              }`}
            >
              {step.label}
            </span>
          </div>
          {index < statusSteps.length - 1 && (
            <div className="mx-2 h-1 flex-1 overflow-hidden rounded-full bg-panel-line">
              <motion.div
                className="h-full origin-left bg-ono-red"
                initial={{ scaleX: 0 }}
                animate={{ scaleX: index < currentStepIndex ? 1 : 0 }}
                transition={{ duration: 0.8, delay: index * 0.15 }}
              />
            </div>
          )}
        </div>
      ))}
    </div>
  );
}
