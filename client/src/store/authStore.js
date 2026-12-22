import { create } from "zustand";
import { useCartStore } from "./cartStore";
import { clearBranchCookie } from "../lib/branchCookie";

// The signed-in customer. The session itself lives in an httpOnly cookie
// that the server sets; this store only remembers who it belongs to.
export const useAuthStore = create((set) => ({
  customer: null,
  status: "loading", // "loading" | "ready" | "error"

  load: async () => {
    try {
      const res = await fetch("/api/customers/me");
      // The server answers null when nobody is signed in
      if (res.ok) set({ customer: await res.json(), status: "ready" });
      else set({ status: "error" });
    } catch {
      set({ status: "error" });
    }
  },

  // mode is "signup" or "login"; returns an error message, or null on success
  authenticate: async (mode, details) => {
    try {
      const res = await fetch(`/api/customers/${mode}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(details),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) return data.message || "Something went wrong. Please try again.";
      // A new account always starts by choosing its branch
      if (mode === "signup") clearBranchCookie();
      set({ customer: data, status: "ready" });
      return null;
    } catch {
      return "Can't reach the server. Please check your connection.";
    }
  },

  logout: async () => {
    try {
      const res = await fetch("/api/customers/logout", { method: "POST" });
      if (!res.ok) return false;
    } catch {
      return false;
    }
    useCartStore.getState().clearCart(); // don't leave a cart for the next person
    clearBranchCookie(); // the next person picks their own branch
    set({ customer: null });
    return true;
  },
}));
