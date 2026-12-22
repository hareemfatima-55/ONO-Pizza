import { useEffect, useRef } from "react";
import { useReducedMotion } from "motion/react";
import { logo } from "../lib/images";

const THICKNESS = 18; // pixels
const LAYERS = 14; // slices stacked to form the coin's edge
const TURN_MS = 9000; // one slow spin

// The coin is drawn flat (no 3D layers): each disc is squeezed sideways by cos(angle) and shifted by
// sin(angle) times its depth, which gives the same picture as a coin turning around its vertical axis.
// The angle lives in CSS variables (see index.css), so these keyframes animate the variable.
const turn = (degrees) => ({ "--coin": `${degrees}deg` });
const flipTurn = (degrees) => ({ "--flip": `${degrees}deg` });

// The ONO logo as a coin: it spins slowly, tilts towards the mouse
// and flips when clicked. It used to be built from 3D layers, which glitched on some graphics
// cards at the moment the coin is edge-on (a huge stretched red shape flashed across the page).
export default function LogoCoin({ className = "h-40 w-40" }) {
  const reduceMotion = useReducedMotion();
  const tilt = useRef(null);
  const flipper = useRef(null);
  const spinner = useRef(null);
  const spin = useRef(null); // the endless spin
  const settle = useRef(null); // turning to face the visitor

  function startSpinning() {
    settle.current?.cancel();
    spin.current?.cancel();
    spin.current = spinner.current.animate([turn(0), turn(360)], {
      duration: TURN_MS,
      iterations: Infinity,
    });
  }

  useEffect(() => {
    if (reduceMotion) return;
    startSpinning();
    return () => {
      settle.current?.cancel();
      spin.current?.cancel();
    };
  }, [reduceMotion]);

  function handleEnter(e) {
    if (e.pointerType !== "mouse" || !spin.current) return;
    const angle = (((spin.current.currentTime || 0) % TURN_MS) / TURN_MS) * 360;
    spin.current.cancel();
    // Turn to face the visitor, the short way round
    settle.current = spinner.current.animate([turn(angle), turn(angle > 180 ? 360 : 0)], {
      duration: 500,
      easing: "cubic-bezier(0.34, 1.4, 0.64, 1)",
      fill: "forwards",
    });
  }

  function handleMove(e) {
    if (e.pointerType !== "mouse") return;
    const box = e.currentTarget.getBoundingClientRect();
    const y = ((e.clientX - box.left) / box.width - 0.5) * 50;
    const x = -((e.clientY - box.top) / box.height - 0.5) * 50;
    tilt.current.style.setProperty("--tilt-x", `${x}deg`);
    tilt.current.style.setProperty("--tilt-y", `${y}deg`);
  }

  function handleLeave(e) {
    tilt.current.style.removeProperty("--tilt-x");
    tilt.current.style.removeProperty("--tilt-y");
    if (e.pointerType === "mouse" && !reduceMotion) startSpinning();
  }

  function flip() {
    if (flipper.current.getAnimations().length) return;
    flipper.current.animate([flipTurn(0), flipTurn(360)], {
      duration: 900,
      easing: "ease-in-out",
    });
  }

  const face = (side, depth) => (
    <span
      className={`coin-disc coin-face-${side} border-4 border-white bg-white`}
      style={{ "--z": `${depth}px` }}
    >
      <img
        src={logo}
        alt=""
        draggable={false}
        className="h-full w-full rounded-full object-cover"
      />
    </span>
  );

  const layer = "absolute inset-0";

  return (
    <div className="coin-bob flex shrink-0 flex-col items-center">
      <button
        type="button"
        onClick={flip}
        onPointerEnter={handleEnter}
        onPointerMove={handleMove}
        onPointerLeave={handleLeave}
        aria-label="Spin the ONO Pizza coin"
        className={`relative rounded-full ${className}`}
      >
        <span ref={tilt} className={`${layer} coin-tilt`}>
          <span ref={flipper} className={layer}>
            <span
              ref={spinner}
              data-coin
              className={layer}
              style={reduceMotion ? turn(-22) : undefined}
            >
              {Array.from({ length: LAYERS }, (_, i) => (
                <span
                  key={i}
                  className="coin-disc coin-slice"
                  style={{
                    background: i % 2 ? "#a5141d" : "#c81c26",
                    "--z": `${(i / (LAYERS - 1) - 0.5) * THICKNESS}px`,
                  }}
                />
              ))}
              {face("front", THICKNESS / 2 + 0.5)}
              {face("back", -(THICKNESS / 2 + 0.5))}
            </span>
          </span>
        </span>
      </button>
      <span
        aria-hidden="true"
        className="mt-4 h-3 w-2/3 rounded-[50%] bg-black/20 blur-md"
      />
    </div>
  );
}
