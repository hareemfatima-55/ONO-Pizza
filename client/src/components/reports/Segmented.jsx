import { useId } from "react";
import { motion } from "motion/react";

// A row of choices with a highlight that slides to the selected one
export default function Segmented({ label, options, value, onChange, small }) {
  const id = useId();

  return (
    <div
      role="group"
      aria-label={label}
      className="flex max-w-full gap-1 overflow-x-auto rounded-full border border-panel-line bg-panel p-1"
    >
      {options.map((option) => {
        const selected = option.value === value;
        return (
          <button
            key={option.value}
            type="button"
            aria-pressed={selected}
            onClick={() => onChange(option.value)}
            className={`relative shrink-0 whitespace-nowrap rounded-full font-body font-semibold ${
              small ? "px-3 py-1 text-xs" : "px-4 py-1.5 text-sm"
            } ${selected ? "text-white" : "text-stone hover:text-ink"}`}
          >
            {selected && (
              <motion.span
                layoutId={id}
                aria-hidden="true"
                className="absolute inset-0 rounded-full bg-ono-red"
                transition={{ type: "spring", stiffness: 420, damping: 34 }}
              />
            )}
            <span className="relative">{option.label}</span>
          </button>
        );
      })}
    </div>
  );
}
