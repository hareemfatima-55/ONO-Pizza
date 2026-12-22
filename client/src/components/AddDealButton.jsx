import { useEffect, useRef, useState } from "react";
import { useCartStore } from "../store/cartStore";
import { useToastStore } from "../store/toastStore";

export default function AddDealButton({ dealId, name, price, includes = [] }) {
  const addItem = useCartStore((state) => state.addItem);
  const showToast = useToastStore((state) => state.showToast);
  const [justAdded, setJustAdded] = useState(false);
  const timeout = useRef(null);

  // Safely initialize selection choices state using item and selection indices
  const [selections, setSelections] = useState(() => {
    const initial = {};
    includes.forEach((item, itemIdx) => {
      if (typeof item !== "string" && item.selections) {
        item.selections.forEach((sel, selIdx) => {
          if (sel.options && sel.options.length > 0) {
            initial[`${itemIdx}_${selIdx}`] = sel.options[0]; // Default to first option
          }
        });
      }
    });
    return initial;
  });

  useEffect(() => {
    return () => {
      if (timeout.current) clearTimeout(timeout.current);
    };
  }, []);

  function handleOptionChange(key, value) {
    setSelections((prev) => ({ ...prev, [key]: value }));
  }

  function handleAdd() {
    const selectedOptionsList = [];

    // Safely match stored index keys back to their labels and choices
    includes.forEach((item, itemIdx) => {
      if (typeof item !== "string" && item.selections) {
        item.selections.forEach((sel, selIdx) => {
          const key = `${itemIdx}_${selIdx}`;
          const choice = selections[key] || sel.options[0];
          if (choice) {
            selectedOptionsList.push(`${sel.label}: ${choice}`);
          }
        });
      }
    });

    // Create a unique cart ID using choice strings so different flavors stay separate
    const customCartId =
      selectedOptionsList.length > 0
        ? `deal-${dealId}-${selectedOptionsList.join("-").replace(/\s+/g, "")}`
        : `deal-${dealId}`;

    addItem({
      id: customCartId,
      dealId,
      name,
      price,
      selectedOptions: selectedOptionsList,
    });

    showToast(`Added ${name} to cart`);
    setJustAdded(true);
    if (timeout.current) clearTimeout(timeout.current);
    timeout.current = setTimeout(() => setJustAdded(false), 900);
  }

  // Check if this deal has any configurable selections
  const hasSelections = includes.some(
    (item) => typeof item !== "string" && item.selections && item.selections.length > 0,
  );

  return (
    <div className="w-full space-y-3">
      {/* Dropdown Options */}
      {hasSelections && (
        <div className="space-y-3 rounded-xl bg-ink/40 p-3 text-left">
          {includes.map((item, itemIdx) => {
            if (typeof item === "string" || !item.selections) return null;
            return (
              <div key={itemIdx} className="space-y-2">
                <p className="font-body text-xs font-semibold text-cream">{item.name}</p>
                {item.selections.map((sel, selIdx) => {
                  const key = `${itemIdx}_${selIdx}`;
                  return (
                    <div key={selIdx} className="flex flex-col gap-1 pl-2">
                      <label className="font-body text-xs font-medium text-stone">
                        {sel.label}:
                      </label>
                      <select
                        value={selections[key] || ""}
                        onChange={(e) => handleOptionChange(key, e.target.value)}
                        className="w-full rounded-lg border border-panel-line bg-ink px-2.5 py-1.5 font-body text-xs text-cream outline-none focus:border-ono-red"
                      >
                        {sel.options.map((opt, oIdx) => (
                          <option key={oIdx} value={opt}>
                            {opt}
                          </option>
                        ))}
                      </select>
                    </div>
                  );
                })}
              </div>
            );
          })}
        </div>
      )}

      {/* Add Button */}
      <button
        type="button"
        onClick={handleAdd}
        aria-label={`Add ${name} to cart`}
        className={`w-full rounded-full px-5 py-2 font-body text-sm font-semibold text-cream shadow-md transition-all ${
          justAdded ? "scale-105 bg-green-600" : "bg-ono-red hover:bg-ono-red-hover"
        }`}
      >
        {justAdded ? "Added ✓" : "Add to Cart"}
      </button>
    </div>
  );
}
