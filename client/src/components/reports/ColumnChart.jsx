import { useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";

// A round number at or above each quarter of the biggest value
function scaleFor(max, wholeNumbers) {
  const rough = Math.max(max, 1) / 4;
  const power = 10 ** Math.floor(Math.log10(rough));
  const nice = [1, 2, 2.5, 5, 10].map((m) => m * power);
  let step = nice.find((s) => s >= rough && (!wholeNumbers || Number.isInteger(s)));
  if (!step) step = Math.ceil(rough);
  if (wholeNumbers) step = Math.max(1, step);
  const top = Math.max(1, Math.ceil(max / step)) * step;
  return {
    top,
    ticks: Array.from({ length: Math.round(top / step) + 1 }, (_, i) => i * step),
  };
}

// Columns growing from one baseline, with an optional marker for the earlier
// period on each. Point at a column (or tab to it) to read its figures.
//
// bars: [{ key, label, showLabel, value, compare, muted, title, rows }]
export default function ColumnChart({ bars, formatTick, ariaLabel, wholeNumbers }) {
  const [active, setActive] = useState(null);
  const reduceMotion = useReducedMotion();
  const biggest = Math.max(0, ...bars.flatMap((b) => [b.value, b.compare || 0]));
  const { top, ticks } = scaleFor(biggest, wholeNumbers);
  const height = (value) => `${(value / top) * 100}%`;
  const tip = active === null ? null : bars[active];
  // The tooltip leans inwards near either edge so it is never cut off
  const position = active === null ? 0 : (active + 0.5) / bars.length;
  const lean = position < 0.25 ? "0%" : position > 0.75 ? "-100%" : "-50%";

  return (
    <div role="group" aria-label={ariaLabel} className="font-body">
      <div className="flex h-56 gap-2 pt-2">
        {/* Side scale */}
        <div aria-hidden="true" className="relative w-10 shrink-0">
          {ticks.map((tick) => (
            <span
              key={tick}
              className="absolute right-0 translate-y-1/2 text-[10px] tabular-nums text-stone"
              style={{ bottom: height(tick) }}
            >
              {formatTick(tick)}
            </span>
          ))}
        </div>

        <div className="relative min-w-0 flex-1" onPointerLeave={() => setActive(null)}>
          {ticks.map((tick) => (
            <div
              key={tick}
              aria-hidden="true"
              className={`absolute inset-x-0 h-px ${tick === 0 ? "bg-[#bdb2ab]" : "bg-[#eee9e5]"}`}
              style={{ bottom: height(tick) }}
            />
          ))}

          <div className="absolute inset-0 flex">
            {bars.map((bar, i) => (
              <div
                key={i}
                tabIndex={0}
                role="img"
                aria-label={`${bar.title}: ${bar.rows.map((r) => `${r.label} ${r.value}`).join(", ")}`}
                data-column={bar.key}
                onPointerEnter={() => setActive(i)}
                onPointerDown={() => setActive(i)}
                onFocus={() => setActive(i)}
                onBlur={() => setActive(null)}
                className={`relative flex min-w-0 flex-1 items-end justify-center rounded-t-md px-px transition-colors duration-150 ${
                  active === i ? "bg-ink/5" : ""
                }`}
              >
                <motion.span
                  data-bar
                  className={`w-[62%] max-w-6 rounded-t-[4px] transition-[filter,background-color] duration-150 ${
                    bar.muted ? "bg-[#c4b6ad]" : "bg-ono-red"
                  } ${active === i ? "brightness-90" : ""}`}
                  style={{ minHeight: bar.value > 0 ? 2 : 0 }}
                  initial={{ height: "0%" }}
                  animate={{ height: height(bar.value) }}
                  transition={
                    reduceMotion
                      ? { duration: 0 }
                      : { type: "spring", stiffness: 170, damping: 22, delay: i * 0.015 }
                  }
                />
                {bar.compare > 0 && (
                  <motion.span
                    data-marker
                    aria-hidden="true"
                    className="pointer-events-none absolute left-1/2 h-[3px] w-[86%] max-w-8 -translate-x-1/2 rounded-full bg-ink ring-1 ring-panel"
                    initial={{ bottom: "0%", opacity: 0 }}
                    animate={{
                      bottom: `calc(${height(bar.compare)} - 1.5px)`,
                      opacity: 1,
                    }}
                    transition={{ duration: reduceMotion ? 0 : 0.5, delay: 0.2 }}
                  />
                )}
              </div>
            ))}
          </div>

          <AnimatePresence>
            {tip && (
              <motion.div
                role="tooltip"
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.15 }}
                className="pointer-events-none absolute top-0 z-10 w-max max-w-[220px] rounded-lg border border-panel-line bg-panel px-3 py-2 shadow-lg"
                style={{ left: `${position * 100}%`, translateX: lean }}
              >
                <p className="text-xs font-bold text-ink">{tip.title}</p>
                {tip.rows.map((row) => (
                  <p key={row.label} className="mt-0.5 text-xs text-stone">
                    <strong className="text-ink">{row.value}</strong> {row.label}
                  </p>
                ))}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Labels under the columns */}
      <div aria-hidden="true" className="mt-1 flex gap-2">
        <div className="w-10 shrink-0" />
        <div className="flex min-w-0 flex-1">
          {bars.map((bar, i) => (
            <div key={i} className="flex min-w-0 flex-1 justify-center">
              <span
                className={`whitespace-nowrap text-[10px] ${
                  active === i ? "font-bold text-ink" : "text-stone"
                } ${bar.showLabel === false ? "invisible" : ""}`}
              >
                {bar.label}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
