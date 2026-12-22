import { motion } from "motion/react";

// "▲ 12%" against the comparison figure. For some numbers (cancellations) a
// rise is bad news, so `lowerIsBetter` flips the colour.
export default function Delta({ now, before, lowerIsBetter = false }) {
  if (!before) {
    return (
      <span className="font-body text-xs text-stone">
        {now ? "none to compare" : "no change"}
      </span>
    );
  }
  const percent = Math.round(((now - before) / before) * 100);
  if (percent === 0) {
    return <span className="font-body text-xs text-stone">no change</span>;
  }
  const up = percent > 0;
  const good = up !== lowerIsBetter;

  return (
    <motion.span
      key={percent}
      initial={{ opacity: 0, y: up ? 6 : -6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.25 }}
      className={`inline-flex items-center gap-1 whitespace-nowrap rounded-full px-2 py-0.5 font-body text-xs font-bold ${
        good ? "bg-green-100 text-green-800" : "bg-amber/15 text-amber"
      }`}
    >
      <span aria-hidden="true">{up ? "▲" : "▼"}</span>
      <span className="sr-only">{up ? "up" : "down"}</span>
      {Math.abs(percent)}%
    </motion.span>
  );
}
