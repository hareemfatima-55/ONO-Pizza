import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useCartStore } from "../store/cartStore";
import { useToastStore } from "../store/toastStore";

export default function AddToCartButton({
  menuItemId,
  name,
  image,
  variants,
  customization,
}) {
  const addItem = useCartStore((state) => state.addItem);
  const showToast = useToastStore((state) => state.showToast);
  const [picking, setPicking] = useState(false);
  const [justAdded, setJustAdded] = useState(false);
  const justAddedTimeout = useRef(null);

  // Only used when this item has a "choose N of these" requirement —
  // holds which variant was picked (so we know the price) while the
  // customer is still making their selections in the modal below.
  const [pendingVariant, setPendingVariant] = useState(null);
  const [selected, setSelected] = useState([]);

  useEffect(() => {
    return () => {
      if (justAddedTimeout.current) clearTimeout(justAddedTimeout.current);
    };
  }, []);

  // A single variant with no meaningful label (or just one option at
  // all) behaves like a simple item — one tap adds it directly. More
  // than one variant means we ask which one first.
  const hasVariantChoice = variants.length > 1;

  function finalizeAdd(variant, customizations) {
    const label = hasVariantChoice ? variant.label : undefined;
    const suffixParts = [label, customizations?.join(", ")].filter(Boolean);
    const displayName = suffixParts.length
      ? `${name} (${suffixParts.join(" — ")})`
      : name;

    addItem({
      id: `${menuItemId}${label ? `-${label}` : ""}${
        customizations ? `-${customizations.join("-")}` : ""
      }`,
      menuItemId,
      variantLabel: label,
      customizations,
      name: displayName,
      price: variant.price,
      image,
    });

    showToast(`Added ${displayName} to cart`);

    setJustAdded(true);
    if (justAddedTimeout.current) clearTimeout(justAddedTimeout.current);
    justAddedTimeout.current = setTimeout(() => setJustAdded(false), 900);

    setPicking(false);
    setPendingVariant(null);
    setSelected([]);
  }

  // Called once we know which variant (price) applies. If this item
  // also needs a "choose N" selection, open that step next instead of
  // adding immediately.
  function handleVariantChosen(variant) {
    if (customization) {
      setPendingVariant(variant);
      setSelected([]);
      setPicking(false);
    } else {
      finalizeAdd(variant);
    }
  }

  function toggleChoice(choice) {
    setSelected((prev) => {
      if (prev.includes(choice)) return prev.filter((c) => c !== choice);
      if (customization && prev.length >= customization.maxSelect) return prev; // already full
      return [...prev, choice];
    });
  }

  const mainButton = (
    <button
      type="button"
      onClick={() => {
        if (!hasVariantChoice) {
          handleVariantChosen(variants[0]);
        } else {
          setPicking(true);
        }
      }}
      aria-label={`Add ${name} to cart`}
      className={`absolute right-2 top-2 flex h-8 w-8 items-center justify-center rounded-full font-body text-lg font-bold text-cream shadow-md transition-all ${
        justAdded ? "scale-125 bg-green-600" : "bg-ono-red hover:scale-110"
      }`}
    >
      {justAdded ? "✓" : "+"}
    </button>
  );

  return (
    <>
      {hasVariantChoice ? (
        <div className="absolute right-2 top-2">
          {!picking ? (
            mainButton
          ) : (
            <div className="flex flex-col gap-1 rounded-xl bg-ink/95 p-1.5 shadow-lg">
              {variants.map((variant) => (
                <button
                  key={variant.label}
                  type="button"
                  onClick={() => handleVariantChosen(variant)}
                  className="whitespace-nowrap rounded-lg bg-ono-red px-2 py-1 font-body text-xs font-semibold text-cream hover:bg-ono-red-hover"
                >
                  {variant.label} · Rs.{variant.price}
                </button>
              ))}
              <button
                type="button"
                onClick={() => setPicking(false)}
                className="font-body text-[10px] text-stone hover:text-cream"
              >
                Cancel
              </button>
            </div>
          )}
        </div>
      ) : (
        mainButton
      )}

      {/* Customization modal — portaled so it isn't clipped by the
          menu card's own overflow/positioning. */}
      {pendingVariant &&
        customization &&
        createPortal(
          <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/70 p-6">
            <div className="w-full max-w-sm rounded-2xl border border-panel-line bg-panel p-5">
              <h3 className="font-display text-lg font-bold text-cream">{name}</h3>
              <p className="mt-1 font-body text-sm text-stone">
                {customization.prompt} ({selected.length}/{customization.maxSelect})
              </p>
              <div className="mt-4 max-h-64 space-y-2 overflow-y-auto">
                {customization.choices.map((choice) => (
                  <label
                    key={choice}
                    className="flex items-center gap-2 font-body text-sm text-cream"
                  >
                    <input
                      type="checkbox"
                      checked={selected.includes(choice)}
                      onChange={() => toggleChoice(choice)}
                    />
                    {choice}
                  </label>
                ))}
              </div>
              <div className="mt-5 flex gap-2">
                <button
                  type="button"
                  onClick={() => finalizeAdd(pendingVariant, selected)}
                  disabled={selected.length !== customization.maxSelect}
                  className="flex-1 rounded-full bg-ono-red py-2 font-body text-sm font-semibold text-cream hover:bg-ono-red-hover disabled:cursor-not-allowed disabled:opacity-40"
                >
                  Add to Cart
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setPendingVariant(null);
                    setSelected([]);
                  }}
                  className="rounded-full border border-panel-line px-4 py-2 font-body text-sm text-stone hover:text-cream"
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>,
          document.body,
        )}
    </>
  );
}
