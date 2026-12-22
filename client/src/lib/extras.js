// "Extra Topping" is added on top of a pizza that is already in the cart,
// so it gets its own card (ExtraToppingCard) instead of the normal one.
export const isExtraTopping = (item) => /^extra topping/i.test(item.name || "");

// The toppings a customer can choose from
export const TOPPINGS = ["Chicken", "Cheese"];
