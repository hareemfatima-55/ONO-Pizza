import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import MagneticButton from "../components/MagneticButton";
import { useCartStore, cartTotal } from "../store/cartStore";
import { useAuthStore } from "../store/authStore";
import { getBranchCookie, clearBranchCookie } from "../lib/branchCookie";

export default function CheckoutPage() {
  const navigate = useNavigate();
  const items = useCartStore((state) => state.items);
  const clearCart = useCartStore((state) => state.clearCart);
  const total = cartTotal(items);

  const [branch, setBranch] = useState(null);
  const [orderType, setOrderType] = useState("delivery");
  // Filled in from the account, still editable (e.g. ordering for someone else)
  const account = useAuthStore((state) => state.customer);
  const reloadAccount = useAuthStore((state) => state.load);
  const [customerName, setCustomerName] = useState(account?.name || "");
  const [phone, setPhone] = useState(account?.phone || "");
  const [address, setAddress] = useState("");
  const [locating, setLocating] = useState(false);
  const [locationError, setLocationError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const slug = getBranchCookie();
    if (!slug) return;
    fetch("/api/branches")
      .then((res) => res.json())
      .then((data) => {
        const found = data.find((b) => b.slug === slug);
        if (found) setBranch(found);
      });
  }, []);

  function handleChangeBranch() {
    if (confirm("Changing branches will clear your current cart. Continue?")) {
      clearCart();
      clearBranchCookie();
      navigate("/");
    }
  }

  async function handleUseCurrentLocation() {
    setLocationError("");

    if (!navigator.geolocation) {
      setLocationError("Your browser doesn't support location detection.");
      return;
    }

    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const { latitude, longitude } = position.coords;
        try {
          const res = await fetch(`/api/geocode?lat=${latitude}&lon=${longitude}`);
          const data = await res.json();
          if (data.address) {
            setAddress(data.address);
          } else {
            setLocationError(
              "Found your location, but couldn't turn it into an address — please type it manually.",
            );
          }
        } catch {
          setLocationError("Couldn't look up your address. Please type it manually.");
        }
        setLocating(false);
      },
      () => {
        setLocationError(
          "Location permission denied — please enter your address manually.",
        );
        setLocating(false);
      },
      { enableHighAccuracy: true, timeout: 10000 },
    );
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");

    if (items.length === 0) {
      setError("Your cart is empty.");
      return;
    }
    if (!branch) {
      setError("No branch selected — please go back to the homepage first.");
      return;
    }
    if (orderType === "delivery" && !address.trim()) {
      setError("Please add a delivery address.");
      return;
    }

    setSubmitting(true);
    const res = await fetch("/api/orders", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        items: items.map((item) => ({
          menuItemId: item.menuItemId,
          dealId: item.dealId,
          variantLabel: item.variantLabel,
          customizations: item.customizations,
          selectedOptions: item.selectedOptions || [],
          name: item.name,
          price: item.price,
          quantity: item.quantity,
        })),
        totalPrice: total,
        orderType,
        customerName,
        phone,
        address: orderType === "delivery" ? address : undefined,
        branch: branch.slug,
        branchName: branch.name,
      }),
    });

    setSubmitting(false);

    if (res.ok) {
      const order = await res.json();
      clearCart();
      navigate(`/order/${order._id}`);
    } else if (res.status === 401) {
      reloadAccount(); // session ended: show sign-in again, the cart is kept
    } else {
      const data = await res.json().catch(() => ({}));
      setError(
        data.message || "Something went wrong placing your order. Please try again.",
      );
    }
  }

  const inputClass =
    "w-full rounded-lg border border-panel-line bg-panel px-3 py-2 font-body text-ink outline-none focus:border-ono-red";

  return (
    <main className="mx-auto min-h-screen max-w-2xl px-6 py-10">
      <h1 className="font-display text-3xl font-extrabold text-ink">Checkout</h1>

      {items.length === 0 ? (
        <p className="mt-6 font-body text-stone">
          Your cart is empty —{" "}
          <Link to="/#menu" className="text-ono-red underline">
            go back to the menu
          </Link>{" "}
          to add something first.
        </p>
      ) : (
        <>
          <div className="mt-6 flex items-center justify-between rounded-xl border border-panel-line bg-panel px-4 py-3">
            <span className="font-body text-sm text-ink">
              📍 {branch ? branch.name : "Loading branch..."}
            </span>
            <button
              type="button"
              onClick={handleChangeBranch}
              className="font-body text-xs text-ono-red underline"
            >
              Change branch
            </button>
          </div>

          <div className="mt-4 rounded-2xl border border-panel-line bg-panel p-4">
            <h2 className="font-body text-sm font-semibold uppercase tracking-wide text-amber">
              Your Order
            </h2>
            <div className="mt-3 space-y-2">
              {items.map((item) => (
                <div
                  key={item.id}
                  className="border-b border-panel-line/40 pb-2 last:border-none"
                >
                  <div className="flex justify-between gap-3 font-body text-sm text-ink">
                    <span>
                      {item.quantity} × {item.name}
                    </span>
                    <span className="shrink-0">Rs. {item.price * item.quantity}</span>
                  </div>
                  {item.selectedOptions && item.selectedOptions.length > 0 && (
                    <p className="mt-0.5 font-body text-xs text-stone pl-4">
                      {item.selectedOptions.join(" • ")}
                    </p>
                  )}
                </div>
              ))}
            </div>
            <div className="mt-3 flex justify-between border-t border-panel-line pt-3 font-body font-semibold text-ink">
              <span>Total</span>
              <span className="text-amber">Rs. {total}</span>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div className="flex gap-3">
              <button
                type="button"
                onClick={() => setOrderType("delivery")}
                className={`flex-1 rounded-full py-2 font-body text-sm font-semibold transition-colors ${
                  orderType === "delivery"
                    ? "btn-hollow bg-ono-red text-white"
                    : "border border-panel-line text-stone"
                }`}
              >
                Delivery
              </button>
              <button
                type="button"
                onClick={() => setOrderType("pickup")}
                className={`flex-1 rounded-full py-2 font-body text-sm font-semibold transition-colors ${
                  orderType === "pickup"
                    ? "btn-hollow bg-ono-red text-white"
                    : "border border-panel-line text-stone"
                }`}
              >
                Pickup
              </button>
            </div>

            <div>
              <label className="mb-1 block font-body text-sm text-ink">Full Name</label>
              <input
                required
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                className={inputClass}
              />
            </div>

            <div>
              <label className="mb-1 block font-body text-sm text-ink">
                Phone Number
              </label>
              <input
                required
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="03XX-XXXXXXX"
                className={inputClass}
              />
            </div>

            {orderType === "pickup" && branch && (
              <div
                data-testid="pickup-location"
                className="rounded-xl border border-panel-line bg-panel p-4 font-body text-sm text-ink"
              >
                <p className="font-semibold">Pick up your order here</p>
                <p className="mt-2">{branch.name}</p>
                <p className="text-stone">{branch.address}</p>
                {branch.phone && (
                  <p className="mt-1 text-stone">
                    Phone:{" "}
                    <a href={`tel:${branch.phone.replace(/[^\d+]/g, "")}`} className="underline">
                      {branch.phone}
                    </a>
                  </p>
                )}
                <a
                  href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
                    `ONO Pizza ${branch.address}`,
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-3 inline-block text-xs font-semibold text-ono-red underline"
                >
                  📍 Open in Google Maps
                </a>
              </div>
            )}

            {orderType === "delivery" && (
              <div>
                <div className="mb-1 flex items-center justify-between">
                  <label className="font-body text-sm text-ink">Delivery Address</label>
                  <button
                    type="button"
                    onClick={handleUseCurrentLocation}
                    disabled={locating}
                    className="font-body text-xs font-semibold text-ono-red hover:text-ono-red-hover disabled:opacity-50"
                  >
                    {locating ? "Locating..." : "📍 Use my current location"}
                  </button>
                </div>
                <textarea
                  required
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  rows={3}
                  className={inputClass}
                />
                {locationError && (
                  <p className="mt-1 font-body text-xs text-amber">{locationError}</p>
                )}
              </div>
            )}

            {error && <p className="font-body text-sm text-ono-red">{error}</p>}

            <MagneticButton
              type="submit"
              wrapperClassName="block"
              disabled={submitting || !branch}
              className="btn-hollow w-full rounded-full bg-ono-red py-3 font-body text-base font-semibold text-white disabled:opacity-50"
            >
              {submitting ? "Placing Order..." : `Place Order · Rs. ${total}`}
            </MagneticButton>
          </form>
        </>
      )}
    </main>
  );
}
