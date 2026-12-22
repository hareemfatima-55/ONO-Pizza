import { useCallback } from "react";
import { useNavigate } from "react-router-dom";

// Sends a change to the API. It never throws: the answer says whether it worked.
export default function useAdminSend() {
  const navigate = useNavigate();

  return useCallback(
    async (url, method, body) => {
      try {
        const res = await fetch(url, {
          method,
          headers: body ? { "Content-Type": "application/json" } : undefined,
          body: body ? JSON.stringify(body) : undefined,
        });
        if (res.status === 401) {
          navigate("/admin/login");
          return { ok: false, message: "Your login has expired. Please log in again." };
        }
        const data = await res.json().catch(() => ({}));
        if (res.ok) return { ok: true, data };
        return { ok: false, message: data.message || "That didn't work. Try again." };
      } catch {
        return { ok: false, message: "Couldn't reach the server. Please try again." };
      }
    },
    [navigate],
  );
}
