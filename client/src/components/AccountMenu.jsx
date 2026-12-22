import { useAuthStore } from "../store/authStore";
import { useCartStore } from "../store/cartStore";
import { useToastStore } from "../store/toastStore";

export default function AccountMenu() {
  const customer = useAuthStore((state) => state.customer);
  const logout = useAuthStore((state) => state.logout);
  const showToast = useToastStore((state) => state.showToast);

  async function handleLogout() {
    const hasCart = useCartStore.getState().items.length > 0;
    if (hasCart && !confirm("Log out? Your cart will be emptied.")) return;
    if (!(await logout())) showToast("Couldn't log out. Please try again.");
  }

  return (
    <div className="flex shrink-0 items-center gap-2">
      <span className="hidden max-w-48 truncate text-ink sm:inline">
        Hi, <strong>{customer?.name.split(" ")[0]}</strong>
      </span>
      <button
        type="button"
        onClick={handleLogout}
        className="rounded-full border border-panel-line px-2.5 py-1 font-semibold text-stone hover:border-ono-red hover:text-ono-red"
      >
        Log out
      </button>
    </div>
  );
}
