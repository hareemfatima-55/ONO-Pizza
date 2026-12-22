import { memo, useState } from "react";
import ProductCard from "./ProductCard";
import { useCartStore } from "../store/cartStore";
import { useToastStore } from "../store/toastStore";

// "includes" entries are plain strings (older deals) or { name, selections }
const includeName = (entry) => (typeof entry === "string" ? entry : entry.name);

function DealCard({ deal, eager }) {
  const addItem = useCartStore((state) => state.addItem);
  const showToast = useToastStore((state) => state.showToast);
  const [choices, setChoices] = useState({});

  const includes = deal.includes || [];
  const dropdowns = includes.flatMap((entry, i) =>
    (entry.selections || [])
      .map((sel, j) => ({ ...sel, key: `${i}_${j}`, item: entry.name }))
      .filter((sel) => sel.options?.length > 0),
  );

  // Nothing is pre-selected: every dropdown must be chosen before adding
  const missing = dropdowns.filter((sel) => !choices[sel.key]);
  const allChosen = missing.length === 0;

  function add() {
    if (!allChosen) return;
    const selectedOptions = dropdowns.map((sel) => `${sel.label}: ${choices[sel.key]}`);
    addItem({
      id: selectedOptions.length
        ? `deal-${deal._id}-${selectedOptions.join("-").replace(/\s+/g, "")}`
        : `deal-${deal._id}`,
      dealId: deal._id,
      name: deal.name,
      price: deal.discountPrice,
      selectedOptions,
      image: deal.image,
    });
    showToast(`Added ${deal.name} to cart`);
    setChoices({});
  }

  return (
    <ProductCard
      id={deal._id}
      eager={eager}
      wide
      name={deal.name}
      description={deal.description || includes.map(includeName).join(", ")}
      image={deal.image}
      price={deal.discountPrice}
      originalPrice={deal.originalPrice}
      needsChoice={dropdowns.length > 0}
      onQuickAdd={add}
      onDialogAdd={add}
      canAdd={allChosen}
      hint={`Please choose: ${missing.map((sel) => sel.label).join(", ")}`}
    >
      <div className="border-t border-panel-line pt-3">
        <p className="font-body text-sm font-semibold text-ink">What&rsquo;s included</p>
        <ul className="mt-2 space-y-1 font-body text-sm text-stone">
          {includes.map((entry, i) => (
            <li key={i}>• {includeName(entry)}</li>
          ))}
        </ul>
      </div>

      {dropdowns.length > 0 && (
        <div className="space-y-3 border-t border-panel-line pt-3">
          {dropdowns.map((sel) => {
            const id = `deal-${deal._id}-${sel.key}`;
            return (
              <div key={sel.key} className="font-body text-sm text-ink">
                <div className="flex items-center justify-between gap-2">
                  <label htmlFor={id}>
                    <span className="font-semibold">{sel.label}</span>
                    <span className="ml-2 text-xs text-stone">{sel.item}</span>
                  </label>
                  <span className="shrink-0 rounded-full bg-amber/15 px-2 py-0.5 text-[10px] font-bold uppercase text-amber">
                    Required
                  </span>
                </div>
                <select
                  id={id}
                  required
                  aria-required="true"
                  value={choices[sel.key] || ""}
                  onChange={(e) =>
                    setChoices((prev) => ({ ...prev, [sel.key]: e.target.value }))
                  }
                  className="mt-1 w-full rounded-lg border border-panel-line bg-page px-3 py-2 text-sm outline-none focus:border-ono-red"
                >
                  <option value="" disabled>
                    Select {sel.label.toLowerCase()}…
                  </option>
                  {sel.options.map((option) => (
                    <option key={option} value={option}>
                      {option}
                    </option>
                  ))}
                </select>
              </div>
            );
          })}
        </div>
      )}
    </ProductCard>
  );
}

export default memo(DealCard);
