"use client";

import { useState, type CSSProperties } from "react";
import { createPortal } from "react-dom";
import { useReducedMotion } from "@/lib/motion";

const FLAVOURS = [
  "linear-gradient(135deg, #fffdfd 0%, #f5edf0 100%)",
  "linear-gradient(135deg, #fff5f8 0%, #fbdce7 100%)",
  "linear-gradient(135deg, #f3faf5 0%, #dcf0e3 100%)",
  "linear-gradient(135deg, #fffaf0 0%, #fcebd0 100%)",
];

// Spread out with simple modular arithmetic so the layout is stable between renders.
const PIECES = Array.from({ length: 18 }, (_, i) => ({
  left: `${4 + ((i * 19) % 92)}%`,
  width: `${18 + (i % 4) * 7}px`,
  height: `${22 + (i % 4) * 8}px`,
  background: FLAVOURS[i % FLAVOURS.length],
  animationDuration: `${11 + (i % 5) * 3}s`,
  animationDelay: `${-(i * 1.3)}s`,
  "--sway": `${(i % 2 === 0 ? 1 : -1) * (14 + (i % 3) * 10)}px`,
  "--tilt": `${(i % 2 === 0 ? 1 : -1) * (12 + (i % 4) * 6)}deg`,
})) as CSSProperties[];

/** Toggle button that lets marshmallows drift down over the whole page. */
export default function MarshmallowRain() {
  const [raining, setRaining] = useState(false);
  const reducedMotion = useReducedMotion();
  if (reducedMotion) return null;

  return (
    <>
      <button type="button" aria-pressed={raining} onClick={() => setRaining((r) => !r)} className="bubble relative z-10 px-3.5 py-1 text-xs">
        <span className="ink-soft">{raining ? "Stop the rain" : "Make it rain"}</span>
      </button>
      {raining &&
        createPortal(
          <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-30 overflow-hidden">
            {PIECES.map((style, i) => (
              <div key={i} className="marshmallow absolute -top-12" style={style} />
            ))}
          </div>,
          document.body,
        )}
    </>
  );
}
