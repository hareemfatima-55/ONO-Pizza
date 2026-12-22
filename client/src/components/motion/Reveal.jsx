import { useEffect, useRef } from "react";
import { revealOnView } from "../../lib/reveal";

const effects = {
  // Menu items rise and un-blur
  rise: { columns: 4, view: { threshold: 0.15 } },
  // Deals grow into focus from a soft blur
  zoom: { columns: 3, view: { rootMargin: "0px 0px -80px 0px" } },
  // The photo inside a card grows into focus
  photo: { columns: 1, view: {} },
};

// Content animates in as it scrolls into view, one card after another.
// The animation itself is plain CSS.
export default function Reveal({ index = 0, effect = "rise", children }) {
  const ref = useRef(null);
  const { columns, view } = effects[effect];
  const delay = effect === "photo" ? 150 : (index % columns) * 90;

  useEffect(() => revealOnView(ref.current, view), [view]);

  return (
    <div
      ref={ref}
      className={`reveal reveal-${effect} h-full w-full`}
      style={{ transitionDelay: `${delay}ms` }}
    >
      {children}
    </div>
  );
}
