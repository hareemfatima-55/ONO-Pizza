import { memo, useState } from "react";
import ProductCard from "./ProductCard";
import { OptionGroup, rowClass } from "./MenuItemCard";
import { TOPPINGS } from "../lib/extras";
import { useCartStore } from "../store/cartStore";
import { useToastStore } from "../store/toastStore";

// Extra topping: the customer says WHICH pizza in the cart it is for, and the
// size follows that pizza. Kept apart from MenuItemCard so only this one card
// listens to the cart.
function ExtraToppingCard({ item }) {
  const addItem = useCartStore((state) => state.addItem);
  const cartItems = useCartStore((state) => state.items);
  const showToast = useToastStore((state) => state.showToast);
  const [topping, setTopping] = useState(null);
  const [pizzaId, setPizzaId] = useState(null);

  const { _id, name, image, variants } = item;
  const lowestPrice = Math.min(...variants.map((v) => v.price));

  // Only pizzas that have a size in the cart can take a topping
  const pizzas = cartItems.filter((i) => i.category === "Pizza" && i.variantLabel);
  const pizza = pizzas.find((p) => p.id === pizzaId); // gone from the cart = not chosen
  const variant = pizza && variants.find((v) => v.label === pizza.variantLabel);
  const canAdd = Boolean(topping && pizza && variant);

  function add() {
    if (!canAdd) return;
    const options = [`Topping: ${topping}`, `For: ${pizza.name}`];
    addItem({
      id: `${_id}-${variant.label}-${topping}-${pizza.id}`,
      menuItemId: _id,
      category: item.category,
      variantLabel: variant.label,
      forItemId: pizza.id,
      selectedOptions: options,
      name: `${name} (${variant.label})`,
      price: variant.price,
      image,
    });
    showToast(`Added ${topping} topping for ${pizza.name}`);
    setTopping(null);
    setPizzaId(null);
  }

  let hint = "Please make your selection above.";
  if (pizzas.length === 0) hint = "Add a pizza to your cart first.";
  else if (pizza && !variant) hint = `There is no ${pizza.variantLabel} extra topping.`;

  return (
    <ProductCard
      id={_id}
      name={name}
      description={item.description}
      image={image}
      price={lowestPrice}
      starting
      needsChoice
      onQuickAdd={add}
      onDialogAdd={add}
      dialogPrice={variant?.price}
      canAdd={canAdd}
      hint={hint}
    >
      <OptionGroup title="Which pizza is it for?" note="Required">
        {pizzas.length === 0 ? (
          <p className="px-2 py-2 font-body text-sm text-stone">
            Your cart has no pizza yet. Add a pizza first, then come back here.
          </p>
        ) : (
          pizzas.map((p) => (
            <label key={p.id} className={rowClass}>
              <input
                type="radio"
                name={`topping-pizza-${_id}`}
                checked={pizzaId === p.id}
                onChange={() => setPizzaId(p.id)}
                className="h-4 w-4 accent-ono-red"
              />
              <span className="flex-1">
                {p.quantity} × {p.name}
              </span>
            </label>
          ))
        )}
      </OptionGroup>

      <OptionGroup title="Topping" note="Required">
        {TOPPINGS.map((t) => (
          <label key={t} className={rowClass}>
            <input
              type="radio"
              name={`topping-kind-${_id}`}
              checked={topping === t}
              onChange={() => setTopping(t)}
              className="h-4 w-4 accent-ono-red"
            />
            {t}
          </label>
        ))}
      </OptionGroup>

      <div className="border-t border-panel-line pt-3 font-body text-sm">
        <p className="font-semibold text-ink">Size</p>
        <p className="mt-1 text-stone" aria-live="polite">
          {pizza
            ? variant
              ? `${variant.label}, to match your pizza. Rs. ${variant.price}`
              : `${pizza.variantLabel} is not available for extra toppings.`
            : "Chosen for you once you pick the pizza."}
        </p>
      </div>
    </ProductCard>
  );
}

export default memo(ExtraToppingCard);
