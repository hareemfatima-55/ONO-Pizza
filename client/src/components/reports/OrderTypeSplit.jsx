import { useState } from "react";
import { motion } from "motion/react";
import { plural, rupees } from "./format";

const looks = {
  delivery: { name: "Delivery", colour: "bg-ono-red" },
  pickup: { name: "Pickup", colour: "bg-[#257de0]" },
};

// How the orders split between delivery and pickup
export default function OrderTypeSplit({ types }) {
  const [active, setActive] = useState(null);
  const total = types.reduce((sum, t) => sum + t.orders, 0);
  const percent = (t) => (total ? Math.round((t.orders / total) * 100) : 0);

  return (
    <div className="font-body">
      <div aria-hidden="true" className="flex h-3 gap-0.5 overflow-hidden rounded-full">
        {types
          .filter((t) => t.orders > 0)
          .map((t) => (
            <motion.span
              key={t.type}
              onPointerEnter={() => setActive(t.type)}
              onPointerLeave={() => setActive(null)}
              className={`h-full transition-opacity ${looks[t.type].colour} ${
                active && active !== t.type ? "opacity-35" : ""
              }`}
              initial={{ width: "0%" }}
              animate={{ width: `${(t.orders / total) * 100}%` }}
              transition={{ duration: 0.7, ease: "easeOut" }}
            />
          ))}
      </div>

      <ul className="mt-3 grid grid-cols-2 gap-3">
        {types.map((t) => (
          <li
            key={t.type}
            data-type={t.type}
            onPointerEnter={() => setActive(t.type)}
            onPointerLeave={() => setActive(null)}
            className={`rounded-lg p-2 transition-colors ${active === t.type ? "bg-page" : ""}`}
          >
            <p className="flex items-center gap-2 text-xs font-semibold text-stone">
              <span
                aria-hidden="true"
                className={`h-2.5 w-2.5 rounded-sm ${looks[t.type].colour}`}
              />
              {looks[t.type].name}
            </p>
            <p className="mt-1 text-xl font-bold text-ink">{percent(t)}%</p>
            <p className="text-xs text-stone">
              {plural(t.orders, "order")} · {rupees(t.revenue)}
            </p>
          </li>
        ))}
      </ul>
    </div>
  );
}
