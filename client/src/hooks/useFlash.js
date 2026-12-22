import { useCallback, useEffect, useRef, useState } from "react";

// Remembers which rows should be lit up for a moment, and why
export default function useFlash() {
  const [flashes, setFlashes] = useState({});
  const timers = useRef(new Map());

  const flash = useCallback((id, kind, ms = 2600) => {
    clearTimeout(timers.current.get(id));
    setFlashes((all) => ({ ...all, [id]: kind }));
    timers.current.set(
      id,
      setTimeout(() => {
        setFlashes((all) => {
          const rest = { ...all };
          delete rest[id];
          return rest;
        });
      }, ms),
    );
  }, []);

  useEffect(() => {
    const pending = timers.current;
    return () => pending.forEach(clearTimeout);
  }, []);

  return [flashes, flash];
}
