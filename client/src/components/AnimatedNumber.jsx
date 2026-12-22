import { useEffect, useRef } from "react";
import { animate, useReducedMotion } from "motion/react";

// Counts smoothly from the old value to the new one. `from` makes it count up
// when it first appears; `format` turns the number into text.
export default function AnimatedNumber({ value, from = value, format = String }) {
  const ref = useRef(null);
  const previous = useRef(from);
  const reduceMotion = useReducedMotion();

  useEffect(() => {
    const node = ref.current;
    const controls = animate(previous.current, value, {
      duration: reduceMotion ? 0 : previous.current === value ? 0 : 0.6,
      onUpdate: (latest) => {
        previous.current = latest;
        node.textContent = format(Math.round(latest));
      },
    });
    return () => controls.stop();
  }, [value, reduceMotion, format]);

  // The text is updated by the effect above, so React renders it only once
  const initial = useRef(format(from));
  return <span ref={ref}>{initial.current}</span>;
}
