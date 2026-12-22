import { useState } from "react";
import { AnimatePresence, motion, motionValue, useSpring } from "motion/react";

const PILL_WIDTH = 84;

// Where the pill goes: just below and beside the arrow. Near the right edge of
// the photo it swaps to the other side, so the card never cuts it off.
function pillSpot(e) {
  const rect = e.currentTarget.getBoundingClientRect();
  const x = e.clientX - rect.left;
  const fitsRight = x + 16 + PILL_WIDTH + 4 <= rect.width;
  return [fitsRight ? x + 16 : x - PILL_WIDTH - 6, e.clientY - rect.top + 14];
}

function CursorPill({ point, label }) {
  const smoothX = useSpring(point.x, { stiffness: 600, damping: 45 });
  const smoothY = useSpring(point.y, { stiffness: 600, damping: 45 });

  return (
    <motion.span
      aria-hidden="true"
      className="pointer-events-none absolute left-0 top-0 z-10 h-0 w-0"
      style={{ x: smoothX, y: smoothY }}
    >
      <motion.span
        initial={{ width: 16, height: 16, opacity: 0 }}
        animate={{ width: PILL_WIDTH, height: 34, opacity: 1 }}
        exit={{ width: 16, height: 16, opacity: 0 }}
        transition={{ ease: "easeInOut", duration: 0.2 }}
        className="absolute left-0 top-0 flex items-center justify-center gap-1 overflow-hidden whitespace-nowrap rounded-full bg-black/55 font-body text-sm font-semibold text-white backdrop-blur-md"
      >
        {label} <span className="text-base leading-none">+</span>
      </motion.span>
    </motion.span>
  );
}

// While over an image, the arrow pointer is joined by a "More +" pill.
// Touch screens keep their normal behaviour.
export default function ImageCursor({ children, label = "More" }) {
  const [inside, setInside] = useState(false);
  // Created on the first hover, so cards nobody points at stay lightweight
  const [point, setPoint] = useState(null);

  function handleEnter(e) {
    if (e.pointerType !== "mouse") return;
    const [px, py] = pillSpot(e);
    // A fresh point starts right beside the pointer instead of flying in
    setPoint({ x: motionValue(px), y: motionValue(py) });
    setInside(true);
  }

  function handleMove(e) {
    if (e.pointerType !== "mouse" || !point) return;
    const [px, py] = pillSpot(e);
    point.x.set(px);
    point.y.set(py);
  }

  return (
    <div
      className={`relative ${inside ? "cursor-default" : ""}`}
      onClick={() => setInside(false)}
      onPointerEnter={handleEnter}
      onPointerMove={handleMove}
      onPointerLeave={() => setInside(false)}
    >
      {children}
      {point && (
        <AnimatePresence>
          {inside && <CursorPill point={point} label={label} />}
        </AnimatePresence>
      )}
    </div>
  );
}
