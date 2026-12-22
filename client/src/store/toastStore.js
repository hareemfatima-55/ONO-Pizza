import { create } from "zustand";

let nextId = 0;

// A queue rather than a single message, so adding two items quickly
// shows two toasts stacked, instead of the second one replacing the
// first before anyone reads it.
export const useToastStore = create((set) => ({
  toasts: [],
  // type: "success", "error" or "edit" on the admin side; plain otherwise
  showToast: (message, type) => {
    const id = nextId++;
    // At most three at a time, so a busy admin screen isn't covered. A success
    // clears any earlier error message.
    set((state) => ({
      toasts: [
        ...state.toasts.filter((t) => type !== "success" || t.type !== "error").slice(-2),
        { id, message, type },
      ],
    }));
    setTimeout(
      () => {
        set((state) => ({ toasts: state.toasts.filter((t) => t.id !== id) }));
      },
      type === "error" ? 6000 : 2500,
    );
  },
  dismissToast: (id) =>
    set((state) => ({ toasts: state.toasts.filter((t) => t.id !== id) })),
}));
