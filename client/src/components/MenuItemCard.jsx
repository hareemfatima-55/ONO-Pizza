import { memo, useState } from "react";
import ProductCard from "./ProductCard";
import { useCartStore } from "../store/cartStore";
import { useToastStore } from "../store/toastStore";

export function OptionGroup({ title, note, children }) {
  return (
    <fieldset className="border-t border-panel-line pt-3">
      <legend className="sr-only">{title}</legend>
      <div className="flex items-start justify-between gap-3">
        <p className="font-body text-sm font-semibold text-ink">{title}</p>
        <span className="shrink-0 rounded-full bg-amber/15 px-2 py-0.5 font-body text-[10px] font-bold uppercase text-amber">
          {note}
        </span>
      </div>
      <div className="mt-2 space-y-1">{children}</div>
    </fieldset>
  );
}

export const rowClass =
  "flex cursor-pointer items-center gap-3 rounded-lg px-2 py-2 font-body text-sm text-ink transition-colors hover:bg-page";

function MenuItemCard({ item }) {
  const addItem = useCartStore((state) => state.addItem);
  const showToast = useToastStore((state) => state.showToast);
  const [variantLabel, setVariantLabel] = useState(null);
  const [selected, setSelected] = useState([]);

  const { _id, name, image, variants, customization, category } = item;
  const hasVariantChoice = variants.length > 1;
  const needsChoice = hasVariantChoice || Boolean(customization);
  const lowestPrice = Math.min(...variants.map((v) => v.price));
  const chosenVariant = hasVariantChoice
    ? variants.find((v) => v.label === variantLabel)
    : variants[0];
  const choicesDone = !customization || selected.length === customization.maxSelect;

  function add() {
    const variant = chosenVariant;
    const customizations = customization ? selected : undefined;
    const label = hasVariantChoice ? variant.label : undefined;
    const suffix = [label, customizations?.join(", ")].filter(Boolean);
    const displayName = suffix.length ? `${name} (${suffix.join(" — ")})` : name;

    addItem({
      id: `${_id}${label ? `-${label}` : ""}${
        customizations ? `-${customizations.join("-")}` : ""
      }`,
      menuItemId: _id,
      category, // lets "Extra Topping" find the pizzas in the cart
      variantLabel: label,
      customizations,
      name: displayName,
      price: variant.price,
      image,
    });
    showToast(`Added ${displayName} to cart`);
    setVariantLabel(null);
    setSelected([]);
  }

  function toggleChoice(choice) {
    setSelected((prev) => {
      if (prev.includes(choice)) return prev.filter((c) => c !== choice);
      if (prev.length >= customization.maxSelect) return prev;
      return [...prev, choice];
    });
  }

  return (
    <ProductCard
      id={_id}
      name={name}
      description={item.description}
      image={image}
      price={lowestPrice}
      starting={hasVariantChoice}
      needsChoice={needsChoice}
      onQuickAdd={add}
      onDialogAdd={add}
      dialogPrice={chosenVariant?.price}
      canAdd={Boolean(chosenVariant) && choicesDone}
      hint="Please make your selection above."
    >
      {hasVariantChoice && (
        <OptionGroup title="Choose your option" note="Required">
          {variants.map((v) => (
            <label key={v.label} className={rowClass}>
              <input
                type="radio"
                name={`variant-${_id}`}
                checked={variantLabel === v.label}
                onChange={() => setVariantLabel(v.label)}
                className="h-4 w-4 accent-ono-red"
              />
              <span className="flex-1">{v.label}</span>
              <span className="text-stone">Rs. {v.price}</span>
            </label>
          ))}
        </OptionGroup>
      )}

      {customization && (
        <OptionGroup
          title={customization.prompt}
          note={`${selected.length}/${customization.maxSelect} chosen`}
        >
          {customization.choices.map((choice) => (
            <label key={choice} className={rowClass}>
              <input
                type="checkbox"
                checked={selected.includes(choice)}
                disabled={
                  !selected.includes(choice) && selected.length >= customization.maxSelect
                }
                onChange={() => toggleChoice(choice)}
                className="h-4 w-4 accent-ono-red"
              />
              {choice}
            </label>
          ))}
        </OptionGroup>
      )}
    </ProductCard>
  );
}

export default memo(MenuItemCard);
