import { motion } from "motion/react";

// Named rows, longest bar first. Rows can be made clickable.
export default function RankedBars({ rows, label }) {
  const biggest = Math.max(1, ...rows.map((r) => r.amount));

  return (
    <ol aria-label={label} className="space-y-1">
      {rows.map((row, i) => {
        const Row = row.onClick ? "button" : "div";
        return (
          <li key={row.key}>
            <Row
              {...(row.onClick && {
                type: "button",
                onClick: row.onClick,
                title: row.hint,
              })}
              data-row={row.key}
              className={`group block w-full rounded-lg px-2 py-1.5 text-left font-body transition-colors duration-150 hover:bg-page ${
                row.onClick ? "cursor-pointer" : ""
              }`}
            >
              <span className="flex flex-wrap items-baseline justify-between gap-x-3">
                <span className="min-w-0 text-sm font-semibold text-ink">
                  {row.name}
                  {row.onClick && (
                    <span
                      aria-hidden="true"
                      className="ml-1 inline-block text-ono-red opacity-0 transition-[opacity,translate] group-hover:translate-x-1 group-hover:opacity-100 group-focus-visible:opacity-100"
                    >
                      →
                    </span>
                  )}
                </span>
                <span className="text-sm font-bold text-ink">{row.value}</span>
              </span>
              <span className="mt-1 block h-2 overflow-hidden">
                <motion.span
                  className="block h-full rounded-r-[4px] bg-ono-red transition-[filter] group-hover:brightness-90"
                  style={{ minWidth: row.amount > 0 ? 3 : 0 }}
                  initial={{ width: "0%" }}
                  animate={{ width: `${(row.amount / biggest) * 100}%` }}
                  transition={{ duration: 0.7, delay: i * 0.05, ease: "easeOut" }}
                />
              </span>
              {(row.detail || row.extra) && (
                <span className="mt-1 flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs text-stone">{row.detail}</span>
                  {row.extra}
                </span>
              )}
            </Row>
          </li>
        );
      })}
    </ol>
  );
}
