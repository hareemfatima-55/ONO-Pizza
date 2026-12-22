import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuthStore } from "../store/authStore";

export default function TrackOrderPage() {
  const navigate = useNavigate();
  const [code, setCode] = useState("");
  const accountPhone = useAuthStore((state) => state.customer?.phone || "");
  const [phone, setPhone] = useState(accountPhone);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setLoading(true);

    const res = await fetch("/api/orders/track", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ code, phone }),
    });

    setLoading(false);

    if (res.ok) {
      const data = await res.json();
      navigate(`/order/${data.orderId}`);
    } else {
      const data = await res.json().catch(() => ({}));
      setError(data.message || "Order not found.");
    }
  }

  const inputClass =
    "w-full rounded-lg border border-panel-line bg-panel px-3 py-2 font-body text-ink outline-none focus:border-ono-red";

  return (
    <main className="mx-auto flex min-h-screen max-w-md flex-col justify-center px-6 py-10">
      <Link to="/" className="mb-6 font-body text-sm font-semibold text-ono-red">
        ← Back to menu
      </Link>
      <h1 className="font-display text-3xl font-extrabold text-ink">Track Your Order</h1>
      <p className="mt-2 font-body text-sm text-stone">
        Enter your order number (shown on your confirmation page, e.g. D15497) and the
        phone number you ordered with.
      </p>

      <form onSubmit={handleSubmit} className="mt-6 space-y-4">
        <div>
          <label className="mb-1 block font-body text-sm text-ink">Order Number</label>
          <input
            required
            value={code}
            onChange={(e) => setCode(e.target.value)}
            placeholder="D15497"
            className={inputClass}
          />
        </div>
        <div>
          <label className="mb-1 block font-body text-sm text-ink">Phone Number</label>
          <input
            required
            type="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="03XX-XXXXXXX"
            className={inputClass}
          />
        </div>

        {error && <p className="font-body text-sm text-ono-red">{error}</p>}

        <button
          type="submit"
          disabled={loading}
          className="btn-hollow w-full rounded-full bg-ono-red py-3 font-body text-base font-semibold text-white transition-colors disabled:opacity-50"
        >
          {loading ? "Looking up..." : "Track Order"}
        </button>
      </form>
    </main>
  );
}
