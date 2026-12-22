import { useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion, useIsPresent } from "motion/react";

// A card "morphs" into this dialog: motion animates between any two elements
// that share the same layoutId.
export const morphSpring = { type: "spring", stiffness: 200, damping: 24 };

function DialogPanel({ layoutId, labelledBy, onClose, children }) {
  const panelRef = useRef(null);
  const closeRef = useRef(onClose);
  closeRef.current = onClose;
  const isPresent = useIsPresent(); // false while the closing animation runs

  // Lock page scrolling, trap keyboard focus, close on Escape
  useEffect(() => {
    const previousFocus = document.activeElement;
    const scrollbar = window.innerWidth - document.documentElement.clientWidth;
    const { overflow, paddingRight } = document.body.style;
    document.body.style.overflow = "hidden";
    document.body.style.paddingRight = `${scrollbar}px`;
    panelRef.current?.focus({ preventScroll: true });

    function onKeyDown(e) {
      if (e.key === "Escape") closeRef.current();
      if (e.key !== "Tab") return;
      const focusable = panelRef.current.querySelectorAll(
        "button:not(:disabled), select, input:not(:disabled)",
      );
      if (focusable.length === 0) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      const active = document.activeElement;
      if (e.shiftKey && (active === first || active === panelRef.current)) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && active === last) {
        e.preventDefault();
        first.focus();
      }
    }

    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = overflow;
      document.body.style.paddingRight = paddingRight;
      previousFocus?.focus?.({ preventScroll: true });
    };
  }, []);

  return (
    <div
      className={`fixed inset-0 z-[60] flex items-center justify-center p-4 ${
        isPresent ? "" : "pointer-events-none"
      }`}
    >
      <motion.div
        className="absolute inset-0 bg-black/50 backdrop-blur-sm"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
        aria-hidden="true"
      />
      <motion.div
        ref={panelRef}
        layoutId={layoutId}
        transition={morphSpring}
        role="dialog"
        aria-modal="true"
        aria-labelledby={labelledBy}
        tabIndex={-1}
        style={{ borderRadius: 16 }}
        className="relative flex max-h-[90vh] w-full max-w-[500px] flex-col overflow-hidden bg-panel shadow-2xl outline-none"
      >
        {children}
        <button
          type="button"
          onClick={onClose}
          aria-label="Close"
          className="absolute right-3 top-3 z-10 flex h-9 w-9 items-center justify-center rounded-full bg-white/90 text-xl leading-none text-ono-red shadow-md"
        >
          &times;
        </button>
      </motion.div>
    </div>
  );
}

export default function MorphingDialog({ open, ...props }) {
  return createPortal(
    <AnimatePresence>{open && <DialogPanel key="dialog" {...props} />}</AnimatePresence>,
    document.body,
  );
}
