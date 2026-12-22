import { clearBranchCookie } from "../lib/branchCookie";
import { useCartStore } from "../store/cartStore";

export default function BranchIndicator({ branchName, onChange }) {
  const clearCart = useCartStore((state) => state.clearCart);

  function handleChange() {
    // Switching branches means whatever's in the cart no longer has a
    // guaranteed-consistent branch, so we clear it rather than risk
    // the exact mismatch bug this whole feature exists to prevent.
    if (confirm("Changing branches will clear your current cart. Continue?")) {
      clearCart();
      clearBranchCookie();
      onChange();
    }
  }

  return (
    <button
      onClick={handleChange}
      className="flex max-w-full items-center gap-1 font-body text-xs text-stone hover:text-ink"
    >
      <span className="truncate">📍 {branchName}</span>
      <span className="shrink-0 underline">Change</span>
    </button>
  );
}
