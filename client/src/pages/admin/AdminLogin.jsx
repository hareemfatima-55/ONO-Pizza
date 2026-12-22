import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Spin, inputClass } from "../../components/admin/ui";

export default function AdminLoginPage() {
  const navigate = useNavigate();
  const [password, setPassword] = useState("");
  const [show, setShow] = useState(false);
  const [error, setError] = useState("");
  const [attempts, setAttempts] = useState(0); // replays the shake
  const [loading, setLoading] = useState(false);

  function fail(message) {
    setError(message);
    setAttempts((n) => n + 1);
    setLoading(false);
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });
      if (res.ok) navigate("/admin");
      else fail("Incorrect password. Try again.");
    } catch {
      fail("Couldn't reach the server. Please try again.");
    }
  }

  return (
    <main className="admin flex min-h-screen items-center justify-center bg-page px-6">
      <form
        key={attempts}
        onSubmit={handleSubmit}
        className={`w-full max-w-sm rounded-2xl border border-panel-line bg-panel p-6 shadow-lg ${
          attempts ? "shake" : "card-rise"
        }`}
      >
        <h1 className="font-display text-2xl font-extrabold text-ink">ONO Pizza Admin</h1>
        <p className="mt-1 font-body text-sm text-stone">Staff access only.</p>

        <label
          htmlFor="admin-password"
          className="mt-6 block font-body text-sm font-semibold text-ink"
        >
          Password
        </label>
        <div className="mt-2 flex gap-2">
          <input
            id="admin-password"
            type={show ? "text" : "password"}
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            aria-invalid={Boolean(error)}
            autoFocus
            className={`${inputClass} min-w-0 flex-1 !text-base`}
          />
          <button
            type="button"
            aria-pressed={show}
            onClick={() => setShow(!show)}
            className="rounded-lg border border-panel-line px-3 font-body text-xs font-semibold text-stone hover:border-ink hover:text-ink"
          >
            {show ? "Hide" : "Show"}
          </button>
        </div>

        {error && (
          <p role="alert" className="mt-2 font-body text-sm text-red-700">
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={loading}
          className="btn-hollow mt-4 flex w-full items-center justify-center gap-2 rounded-full bg-ono-red py-2.5 font-body text-sm font-semibold text-white disabled:opacity-60"
        >
          {loading && <Spin />}
          {loading ? "Checking..." : "Log In"}
        </button>
      </form>
    </main>
  );
}
