import { useEffect, useId, useState } from "react";
import { AnimatePresence, motion } from "motion/react";

function Letters({ text }) {
  const id = useId();
  const seen = {};
  const letters = [...text].map((char) => {
    const key = char.toLowerCase();
    seen[key] = (seen[key] || 0) + 1;
    return { key: `${id}-${key}-${seen[key]}`, char: char === " " ? " " : char };
  });

  return (
    <span className="inline-block whitespace-nowrap">
      <span className="sr-only">{text}</span>
      <span aria-hidden="true" className="relative inline-block">
        <AnimatePresence mode="popLayout" initial={false}>
          {letters.map((letter) => (
            <motion.span
              key={letter.key}
              layoutId={letter.key}
              layoutDependency={text}
              className="inline-block"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ type: "spring", stiffness: 280, damping: 20, mass: 0.3 }}
            >
              {letter.char}
            </motion.span>
          ))}
        </AnimatePresence>
      </span>
    </span>
  );
}

// When the text changes, shared letters glide to their new places and the
// others fade in and out. Until then it is plain text, which is much cheaper
// than one animated element per letter on every card.
export default function TextMorph({ children }) {
  const [shown, setShown] = useState(children);
  const [active, setActive] = useState(false);

  useEffect(() => {
    if (children === shown) return;
    // First split the old text into letters, then change it
    if (!active) setActive(true);
    else setShown(children);
  }, [children, shown, active]);

  if (!active) return <span className="inline-block whitespace-nowrap">{shown}</span>;
  return <Letters text={shown} />;
}
