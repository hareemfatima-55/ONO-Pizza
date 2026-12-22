import { startTransition, useEffect, useState } from "react";
import { flushSync } from "react-dom";

// Counts up to "total" in small steps, giving the browser time to respond
// between them. Used to build a long menu without freezing the page.
export default function useGradualCount(total, step = 4) {
  // Arriving at a link such as /#wings needs the whole page straight away
  const [count, setCount] = useState(() => (window.location.hash ? Infinity : step));

  useEffect(() => {
    if (count >= total) return;
    const timer = setTimeout(() => {
      startTransition(() => setCount((current) => current + step));
    }, 40);

    // A jump link was clicked early: finish first, so it lands in the right place
    function finishBeforeJump(e) {
      if (e.target.closest?.('a[href^="#"]')) flushSync(() => setCount(Infinity));
    }
    document.addEventListener("click", finishBeforeJump, true);

    return () => {
      clearTimeout(timer);
      document.removeEventListener("click", finishBeforeJump, true);
    };
  }, [count, total, step]);

  return count;
}
