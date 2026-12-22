import { useEffect, useRef, useState } from "react";
import { motion } from "motion/react";

export function toAnchorId(category) {
  return category.toLowerCase().replace(/\s+/g, "-");
}

// Which menu section is currently under the category bar?
function useActiveCategory(categories, navRef) {
  const [active, setActive] = useState(null);

  useEffect(() => {
    function update() {
      const line = (navRef.current?.getBoundingClientRect().bottom || 0) + 80;
      let current = null;
      for (const category of categories) {
        const section = document.getElementById(toAnchorId(category));
        if (section && section.getBoundingClientRect().top <= line) current = category;
      }
      setActive(current);
    }
    // Measure at most once per frame, after the browser has laid out the page
    let frame = requestAnimationFrame(update);
    function schedule() {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(update);
    }
    window.addEventListener("scroll", schedule, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
    };
  }, [categories, navRef]);

  return active;
}

const arrowClass =
  "absolute z-10 flex h-9 w-9 items-center justify-center rounded-full border border-panel-line bg-panel text-lg font-bold text-ink shadow-md hover:bg-ono-red hover:text-white";

export default function CategoryNav({ categories }) {
  const navRef = useRef(null);
  const scrollerRef = useRef(null);
  const active = useActiveCategory(categories, navRef);

  const scrollBy = (left) => scrollerRef.current?.scrollBy({ left, behavior: "smooth" });

  // Keep the highlighted pill visible (moves only the bar, not the page)
  useEffect(() => {
    const scroller = scrollerRef.current;
    const pill = scroller?.querySelector('[aria-current="true"]');
    if (!pill) return;
    const bar = scroller.getBoundingClientRect();
    const box = pill.getBoundingClientRect();
    const offset = box.left + box.width / 2 - (bar.left + bar.width / 2);
    scroller.scrollBy({ left: offset, behavior: "smooth" });
  }, [active]);

  return (
    <motion.nav
      layoutRoot
      ref={navRef}
      id="menu-nav"
      aria-label="Menu categories"
      className="sticky top-[var(--header-height,104px)] z-40 border-b border-panel-line bg-page/95 py-1 backdrop-blur"
    >
      <div className="relative mx-auto flex max-w-6xl items-center px-4 sm:px-6">
        <button
          type="button"
          onClick={() => scrollBy(-250)}
          aria-label="Scroll left"
          className={`${arrowClass} left-2`}
        >
          ‹
        </button>

        {/* Hidden scrollbar; the padding leaves room for the glow */}
        <motion.div
          layoutScroll
          ref={scrollerRef}
          className="mx-8 flex items-center gap-3 overflow-x-auto px-3 py-3 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          {categories.map((category) => {
            const isActive = category === active;
            return (
              <span key={category} className="glow shrink-0">
                <a
                  href={`#${toAnchorId(category)}`}
                  aria-current={isActive ? "true" : undefined}
                  className={`relative block whitespace-nowrap rounded-full border bg-panel px-5 py-2.5 font-body text-sm font-bold transition-colors duration-200 ${
                    isActive
                      ? "border-ono-red text-white"
                      : "border-panel-line text-ink hover:border-ono-red hover:text-ono-red"
                  }`}
                >
                  {isActive && (
                    <motion.span
                      layoutId="active-category"
                      layoutDependency={active}
                      className="absolute -inset-px rounded-full bg-ono-red"
                      transition={{ type: "spring", stiffness: 380, damping: 32 }}
                    />
                  )}
                  <span className="relative">{category}</span>
                </a>
              </span>
            );
          })}
        </motion.div>

        <button
          type="button"
          onClick={() => scrollBy(250)}
          aria-label="Scroll right"
          className={`${arrowClass} right-2`}
        >
          ›
        </button>
      </div>
    </motion.nav>
  );
}
