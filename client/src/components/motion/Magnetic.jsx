import { useEffect, useRef } from "react";
import { useReducedMotion } from "motion/react";

// Pulls its content towards a nearby mouse pointer. The spring feel comes from
// the CSS transition on ".magnetic", so idle buttons cost nothing.
// actionArea "self": only while hovering it.
// actionArea "global": as soon as the pointer is within "range" pixels.
export default function Magnetic({
  children,
  intensity = 0.2,
  range = 100,
  actionArea = "self",
  className = "inline-block",
}) {
  const ref = useRef(null);
  const reduceMotion = useReducedMotion();

  function move(x, y) {
    if (ref.current) ref.current.style.translate = x || y ? `${x}px ${y}px` : "";
  }

  function pull(e) {
    if (reduceMotion || e.pointerType !== "mouse" || !ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    // Measure from the resting position, not the displaced one
    const [shiftX, shiftY] = getComputedStyle(ref.current)
      .translate.split(" ")
      .map((value) => parseFloat(value) || 0);
    const dx = e.clientX - (rect.left + rect.width / 2 - (shiftX || 0));
    const dy = e.clientY - (rect.top + rect.height / 2 - (shiftY || 0));
    const distance = Math.hypot(dx, dy);
    const reach = actionArea === "global" ? range : Math.max(range, rect.width);
    const strength = Math.max(0, 1 - distance / reach) * intensity;
    move(dx * strength, dy * strength);
  }

  useEffect(() => {
    if (actionArea !== "global") return;
    window.addEventListener("pointermove", pull);
    return () => window.removeEventListener("pointermove", pull);
  });

  const localHandlers =
    actionArea === "self"
      ? { onPointerMove: pull, onPointerLeave: () => move(0, 0) }
      : {};

  return (
    <span ref={ref} className={`magnetic ${className}`} {...localHandlers}>
      {children}
    </span>
  );
}
