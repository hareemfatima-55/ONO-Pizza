import { useState } from "react";
import { AnimatePresence, motion, useAnimate, useIsPresent } from "motion/react";
import { useAuthStore } from "../store/authStore";
import LogoCoin from "./LogoCoin";
import MagneticButton from "./MagneticButton";
import TextMorph from "./motion/TextMorph";
import { passwordChecks, passwordIsStrong } from "../lib/password";

const REMEMBER_KEY = "ono-has-account";

// Returning visitors start on "Log in", first-timers on "Create account"
function startingMode() {
  try {
    return localStorage.getItem(REMEMBER_KEY) ? "login" : "signup";
  } catch {
    return "signup";
  }
}

const inputClass =
  "w-full rounded-xl border border-panel-line bg-page px-4 py-3 font-body text-sm text-ink outline-none transition-shadow duration-200 focus:border-ono-red focus:shadow-[0_0_0_4px_rgba(216,31,42,0.12)]";

// Slides away when switching to "Log in"
function NameField({ value, onChange }) {
  const isPresent = useIsPresent();

  return (
    <motion.div
      initial={{ height: 0, opacity: 0 }}
      animate={{ height: "auto", opacity: 1 }}
      exit={{ height: 0, opacity: 0 }}
      className="overflow-hidden"
    >
      <label className="block px-1 pb-4">
        <span className="mb-1 block font-body text-sm text-ink">Full name</span>
        <input
          required
          disabled={!isPresent} // while leaving, it must not block the form
          autoComplete="name"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className={inputClass}
        />
      </label>
    </motion.div>
  );
}

export default function SignIn() {
  const authenticate = useAuthStore((state) => state.authenticate);
  const [mode, setMode] = useState(startingMode);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [card, animate] = useAnimate();
  const signingUp = mode === "signup";
  const checks = passwordChecks(password);
  const weakPassword = signingUp && !passwordIsStrong(password);

  function switchMode(next) {
    setMode(next);
    setError("");
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    if (weakPassword) {
      setError("Please choose a stronger password. Every point below must be ticked.");
      return;
    }
    setBusy(true);
    try {
      localStorage.setItem(REMEMBER_KEY, "1");
    } catch {
      // Private browsing: simply start on "Create account" next time
    }
    const message = await authenticate(mode, { name, phone, password });
    if (!message) return; // the gate now shows the page
    try {
      if (signingUp) localStorage.removeItem(REMEMBER_KEY);
    } catch {
      // ignore
    }
    setBusy(false);
    setError(message);
    animate(card.current, { x: [0, -10, 10, -6, 6, 0] }, { duration: 0.4 });
  }

  const submitLabel = signingUp
    ? busy
      ? "Creating account..."
      : "Create account"
    : busy
      ? "Logging in..."
      : "Log in";

  return (
    <main className="flex min-h-screen flex-1 flex-col items-center justify-center px-5 py-10">
      <LogoCoin className="h-28 w-28" />
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ type: "spring", duration: 0.7 }}
        className="mt-6 w-full max-w-sm"
      >
        <div
          ref={card}
          className="rounded-3xl border border-panel-line bg-panel p-6 shadow-xl"
        >
          <h1 className="text-center font-display text-3xl font-extrabold text-ink">
            <TextMorph>{signingUp ? "Join ONO Pizza" : "Welcome back"}</TextMorph>
          </h1>
          <p className="mt-1 text-center font-body text-sm text-stone">
            {signingUp ? "Sign up once to start ordering." : "Log in to start ordering."}
          </p>

          <div className="mt-5 grid grid-cols-2 rounded-full bg-page p-1" role="tablist">
            {[
              ["signup", "Create account"],
              ["login", "Log in"],
            ].map(([key, label]) => (
              <button
                key={key}
                type="button"
                role="tab"
                aria-selected={mode === key}
                onClick={() => switchMode(key)}
                className="relative rounded-full py-2 font-body text-sm font-semibold"
              >
                {mode === key && (
                  <motion.span
                    layoutId="auth-tab"
                    className="absolute inset-0 rounded-full bg-ono-red shadow"
                    transition={{ type: "spring", stiffness: 400, damping: 32 }}
                  />
                )}
                <span
                  className={`relative ${mode === key ? "text-white" : "text-stone"}`}
                >
                  {label}
                </span>
              </button>
            ))}
          </div>

          <form onSubmit={handleSubmit} className="mt-5">
            <AnimatePresence initial={false}>
              {signingUp && <NameField value={name} onChange={setName} />}
            </AnimatePresence>

            <div className="space-y-4 px-1">
              <label className="block">
                <span className="mb-1 block font-body text-sm text-ink">
                  Mobile number
                </span>
                <input
                  required
                  type="tel"
                  autoComplete="tel"
                  placeholder="0300-1234567"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className={inputClass}
                />
              </label>

              <div>
                <label
                  htmlFor="password"
                  className="mb-1 block font-body text-sm text-ink"
                >
                  Password
                </label>
                <div className="relative">
                  <input
                    id="password"
                    required
                    minLength={signingUp ? 8 : undefined}
                    maxLength={100}
                    type={showPassword ? "text" : "password"}
                    autoComplete={signingUp ? "new-password" : "current-password"}
                    placeholder={signingUp ? "At least 8 characters" : ""}
                    aria-describedby={signingUp ? "password-rules" : undefined}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className={`${inputClass} pr-16`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    className="absolute inset-y-0 right-3 font-body text-xs font-semibold text-ono-red-hover"
                  >
                    {showPassword ? "Hide" : "Show"}
                  </button>
                </div>
              </div>

              {signingUp && (
                <ul
                  id="password-rules"
                  aria-label="Password rules"
                  className="space-y-1 rounded-xl bg-page px-3 py-2 font-body text-xs"
                >
                  {checks.map((rule) => (
                    <li
                      key={rule.id}
                      data-ok={rule.ok}
                      className={`flex items-center gap-2 ${
                        rule.ok ? "text-green-700" : "text-stone"
                      }`}
                    >
                      <span aria-hidden="true" className="w-4 text-center font-bold">
                        {rule.ok ? "✓" : "○"}
                      </span>
                      {rule.label}
                      <span className="sr-only">{rule.ok ? " (done)" : " (not yet)"}</span>
                    </li>
                  ))}
                </ul>
              )}

              {error && (
                <p role="alert" className="font-body text-sm text-ono-red">
                  {error}
                </p>
              )}

              <MagneticButton
                type="submit"
                disabled={busy || weakPassword}
                wrapperClassName="block"
                className="btn-hollow w-full rounded-full bg-ono-red py-3 font-body text-sm font-bold text-white shadow-md disabled:opacity-60"
              >
                <TextMorph>{submitLabel}</TextMorph>
              </MagneticButton>
            </div>
          </form>
        </div>
      </motion.div>
    </main>
  );
}
