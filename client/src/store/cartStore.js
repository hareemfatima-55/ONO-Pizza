import { create } from "zustand";

// One line item in the cart. "id" is unique per item+variant combo,
// so "Pizza (Medium)" and "Pizza (Large)" are tracked as separate rows.
// "price" here is only ever used for the client-side display total —
// the server always re-checks the real price using menuItemId +
// variantLabel before an order is actually created, never trusting
// this value directly.
// Fields: id, menuItemId or dealId, variantLabel, customizations,
// selectedOptions, category, forItemId (extra toppings: the pizza line they belong to),
// name, price, quantity, image

// This is the actual store. Any component that calls useCartStore()
// automatically re-renders whenever the cart changes — that's the
// whole point of a state library like Zustand.
export const useCartStore = create((set) => ({
  items: [],

  addItem: (newItem) =>
    set((state) => {
      const existing = state.items.find((item) => item.id === newItem.id);
      if (existing) {
        // Already in the cart — just bump the quantity instead of
        // adding a duplicate row.
        return {
          items: state.items.map((item) =>
            item.id === newItem.id ? { ...item, quantity: item.quantity + 1 } : item,
          ),
        };
      }
      return { items: [...state.items, { ...newItem, quantity: 1 }] };
    }),

  // An extra topping belongs to one pizza ("forItemId"), so it leaves with it
  removeItem: (id) =>
    set((state) => ({
      items: state.items.filter((item) => item.id !== id && item.forItemId !== id),
    })),

  updateQuantity: (id, quantity) =>
    set((state) => {
      if (quantity <= 0) {
        // Dropping to 0 or below just removes the item entirely.
        return {
          items: state.items.filter((item) => item.id !== id && item.forItemId !== id),
        };
      }
      return {
        items: state.items.map((item) => (item.id === id ? { ...item, quantity } : item)),
      };
    }),

  clearCart: () => set({ items: [] }),
}));

// Small helper: total cost of everything currently in the cart.
export function cartTotal(items) {
  return items.reduce((sum, item) => sum + item.price * item.quantity, 0);
}

// Small helper: total number of individual items (for the badge count).
export function cartItemCount(items) {
  return items.reduce((sum, item) => sum + item.quantity, 0);
}
