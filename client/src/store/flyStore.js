import { create } from "zustand";

let nextId = 0;

// Thumbnails currently flying from an "Add to Cart" button to the cart
export const useFlyStore = create((set) => ({
  flights: [],
  flyToCart: (element, image) => {
    const target = document.querySelector("[data-cart-target]");
    if (!element || !target) return;
    const centre = (box) => ({
      x: box.left + box.width / 2,
      y: box.top + box.height / 2,
    });
    const flight = {
      id: nextId++,
      image,
      from: centre(element.getBoundingClientRect()),
      to: centre(target.getBoundingClientRect()),
    };
    set((state) => ({ flights: [...state.flights, flight] }));
  },
  land: (id) => set((state) => ({ flights: state.flights.filter((f) => f.id !== id) })),
}));
