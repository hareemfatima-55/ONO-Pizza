import { motion } from "motion/react";

// The white box each part of the report sits in; boxes rise in one by one
export default function Card({
  title,
  note,
  actions,
  order = 0,
  className = "",
  children,
}) {
  return (
    <motion.section
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: order * 0.06 }}
      className={`min-w-0 rounded-2xl border border-panel-line bg-panel p-4 shadow-sm transition-shadow duration-300 hover:shadow-md sm:p-5 ${className}`}
    >
      {title && (
        <div className="mb-4 flex flex-wrap items-start justify-between gap-2">
          <div>
            <h2 className="font-body text-base font-bold text-ink">{title}</h2>
            {note && <p className="font-body text-xs text-stone">{note}</p>}
          </div>
          {actions}
        </div>
      )}
      {children}
    </motion.section>
  );
}
