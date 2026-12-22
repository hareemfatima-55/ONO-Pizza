import { useEffect, useRef, useState } from "react";
import { useReducedMotion } from "motion/react";

// An endlessly scrolling row. The content is repeated and moves exactly one
// copy per loop, so there is no visible jump. The browser runs the animation
// off the main thread, which keeps the page responsive.
export default function InfiniteSlider({
  children,
  gap = 24,
  speed = 60, // pixels per second
  speedOnHover = 20,
  reverse = false,
}) {
  const trackRef = useRef(null);
  const copyRef = useRef(null);
  const animation = useRef(null);
  const progress = useRef(0);
  const [copyWidth, setCopyWidth] = useState(0);
  const reduceMotion = useReducedMotion();

  useEffect(() => {
    const observer = new ResizeObserver(() => {
      if (copyRef.current) setCopyWidth(copyRef.current.offsetWidth + gap);
    });
    observer.observe(copyRef.current);
    return () => observer.disconnect();
  }, [gap]);

  useEffect(() => {
    if (reduceMotion || !copyWidth) return;
    const duration = (copyWidth / speed) * 1000;
    const ends = [`translateX(${-copyWidth}px)`, "translateX(0px)"];
    if (!reverse) ends.reverse();
    const running = trackRef.current.animate(
      ends.map((transform) => ({ transform })),
      { duration, iterations: Infinity },
    );
    running.currentTime = progress.current * duration; // carry on where it was
    animation.current = running;
    return () => {
      progress.current = ((running.currentTime || 0) % duration) / duration;
      running.cancel();
    };
  }, [copyWidth, speed, reverse, reduceMotion]);

  const setRate = (rate) => animation.current?.updatePlaybackRate(rate);

  return (
    <div
      className={reduceMotion ? "overflow-x-auto" : "overflow-hidden"}
      onPointerEnter={() => setRate(speedOnHover / speed)}
      onPointerLeave={() => setRate(1)}
    >
      <div ref={trackRef} className="flex w-max will-change-transform" style={{ gap }}>
        {[0, 1, 2].map((copy) => (
          <div
            key={copy}
            ref={copy === 0 ? copyRef : undefined}
            aria-hidden={copy > 0}
            className="flex shrink-0"
            style={{ gap }}
          >
            {children}
          </div>
        ))}
      </div>
    </div>
  );
}
