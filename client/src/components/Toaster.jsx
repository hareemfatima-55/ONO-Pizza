import { useState } from "react";
import { createPortal } from "react-dom";
import { useToastStore } from "../store/toastStore";

const looks = {
  default: { mark: "✓", colour: "bg-ono-red" },
  success: { mark: "✓", colour: "bg-green-700" },
  error: { mark: "!", colour: "bg-red-700" },
  edit: { mark: "✎", colour: "bg-amber" },
};

export default function Toaster() {
  const toasts = useToastStore((state) => state.toasts);
  const dismissToast = useToastStore((state) => state.dismissToast);

  return createPortal(
    <div
      role="status"
      className="pointer-events-none fixed left-1/2 top-4 z-[70] flex w-max max-w-[calc(100vw-2rem)] -translate-x-1/2 flex-col items-center gap-2"
    >
      {toasts.map((toast) => (
        <button
          key={toast.id}
          onClick={() => dismissToast(toast.id)}
          className="animate-toast-in pointer-events-auto flex items-center gap-2 rounded-full border border-panel-line bg-panel px-4 py-2.5 font-body text-sm font-semibold text-ink shadow-lg"
        >
          <span
            aria-hidden="true"
            className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-xs text-white ${(looks[toast.type] || looks.default).colour}`}
          >
            {(looks[toast.type] || looks.default).mark}
          </span>
          {toast.message}
        </button>
      ))}
    </div>,
    document.body,
  );
}
