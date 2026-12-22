// One shared observer for all scroll-in effects (see ".reveal" in index.css).
// It is far cheaper than giving every card its own animation objects.
const observers = new Map();

function observerFor(rootMargin, threshold) {
  const key = `${rootMargin}|${threshold}`;
  if (!observers.has(key)) {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          entry.target.dataset.revealed = "";
          observer.unobserve(entry.target);
        }
      },
      { rootMargin, threshold },
    );
    observers.set(key, observer);
  }
  return observers.get(key);
}

// Marks the element the first time it scrolls into view
export function revealOnView(element, { rootMargin = "0px", threshold = 0 } = {}) {
  const observer = observerFor(rootMargin, threshold);
  observer.observe(element);
  return () => observer.unobserve(element);
}
