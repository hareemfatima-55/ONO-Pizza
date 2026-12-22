import { motion } from "motion/react";
import AnimatedNumber from "../AnimatedNumber";
import Delta from "./Delta";

// One headline number: what it is, its value, and how it has moved
export default function StatTile({
  label,
  value,
  format,
  before,
  lowerIsBetter,
  hint,
  order,
}) {
  return (
    <motion.div
      data-stat={label}
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -4 }}
      transition={{ duration: 0.3, delay: order * 0.06 }}
      className="min-w-0 rounded-2xl border border-panel-line bg-panel p-4 shadow-sm transition-[border-color,box-shadow] duration-200 hover:border-ono-red hover:shadow-md"
    >
      <p className="font-body text-xs font-semibold text-stone">{label}</p>
      <p className="mt-1 font-body text-2xl font-bold text-ink">
        <AnimatedNumber value={value} from={0} format={format} />
      </p>
      <div className="mt-1 flex min-h-5 flex-wrap items-center gap-x-2">
        {before !== undefined && (
          <Delta now={value} before={before} lowerIsBetter={lowerIsBetter} />
        )}
        {hint && <span className="font-body text-xs text-stone">{hint}</span>}
      </div>
    </motion.div>
  );
}
