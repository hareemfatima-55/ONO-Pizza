import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Spin } from "./admin/ui";

export default function LogoutButton() {
  const navigate = useNavigate();

  const [busy, setBusy] = useState(false);

  async function handleLogout() {
    setBusy(true);
    try {
      await fetch("/api/admin/logout", { method: "POST" });
      navigate("/admin/login");
    } catch {
      setBusy(false);
    }
  }

  return (
    <button
      onClick={handleLogout}
      disabled={busy}
      className="inline-flex items-center gap-2 rounded-full border border-panel-line px-4 py-2 font-body text-sm text-stone hover:border-ono-red hover:text-ink disabled:opacity-60"
    >
      {busy && <Spin />}
      {busy ? "Logging out..." : "Log Out"}
    </button>
  );
}
