"use client";

import { motion } from "motion/react";
import { useEffect, useState } from "react";
import { useCalmMotion } from "@/lib/device";
import { LogoMark } from "./brand/LogoMark";

/**
 * Brand reveal (video pin5), in the app's default light-blue tones: a glowing jelly orb morphs → dissolves into an aura →
 * "Reset the Moment." → a thin two-tone ring draws itself closed. ≤3.4 s, tap to skip.
 */

const R = (a: number, b: number, c: number, d: number, e: number, f: number, g: number, h: number) =>
  `${a}% ${b}% ${c}% ${d}% / ${e}% ${f}% ${g}% ${h}%`;

export function Splash({ onDone }: { onDone: () => void }) {
  const calm = useCalmMotion();
  const [stage, setStage] = useState(0); // 0 orb · 1 aura + words · 2 ring · 3 fade out

  useEffect(() => {
    const t = calm ? [150, 400, 1300, 1700] : [1300, 1650, 2900, 3400];
    const timers = [
      window.setTimeout(() => setStage(1), t[0]),
      window.setTimeout(() => setStage(2), t[1]),
      window.setTimeout(() => setStage(3), t[2]),
      window.setTimeout(onDone, t[3]),
    ];
    return () => timers.forEach(window.clearTimeout);
  }, [calm, onDone]);

  return (
    <motion.div
      className="fixed inset-0 z-[100] flex cursor-pointer items-center justify-center overflow-hidden bg-ink"
      animate={{ opacity: stage === 3 ? 0 : 1 }}
      transition={{ duration: 0.5 }}
      onClick={onDone}
      aria-label="RESET — Reset the Moment. Tap to skip."
      role="button"
    >
      {/* aura */}
      <motion.div
        className="pointer-events-none absolute size-[130vmax]"
        style={{
          background:
            "radial-gradient(circle, rgba(143,227,255,0.26) 0%, rgba(63,176,255,0.16) 30%, rgba(43,98,217,0.07) 48%, rgba(7,7,10,0) 66%)",
        }}
        initial={{ opacity: 0, scale: 0.6 }}
        animate={{ opacity: stage >= 1 ? 1 : 0, scale: stage >= 1 ? 1 : 0.6 }}
        transition={{ duration: 1.4, ease: "easeOut" }}
      />

      {/* jelly orb */}
      <motion.div
        className="pointer-events-none absolute size-36"
        style={{
          background:
            "radial-gradient(circle at 42% 36%, #ffffff 0%, #dff7ff 14%, #8fe3ff 40%, #3fb0ff 70%, #2b62d9 100%)",
          boxShadow: "0 0 70px 14px rgba(63,176,255,0.45), inset 0 0 18px 2px rgba(143,227,255,0.7)",
        }}
        initial={{ opacity: 0, scale: 0.3, borderRadius: R(50, 50, 50, 50, 50, 50, 50, 50) }}
        animate={
          stage === 0
            ? {
                opacity: 1,
                scale: [0.3, 1, 1.04, 1],
                rotate: [0, 0, 45, 90],
                borderRadius: [
                  R(50, 50, 50, 50, 50, 50, 50, 50),
                  R(38, 62, 55, 45, 45, 40, 60, 55),
                  R(28, 28, 28, 28, 28, 28, 28, 28),
                  R(50, 50, 50, 50, 50, 50, 50, 50),
                ],
              }
            : { opacity: 0, scale: 3.4, filter: "blur(36px)" }
        }
        transition={stage === 0 ? { duration: calm ? 0.1 : 1.3, ease: "easeInOut" } : { duration: 1.1, ease: "easeOut" }}
      />

      {/* ring */}
      <svg viewBox="0 0 200 200" className="pointer-events-none absolute size-[min(72vw,300px)] -rotate-90 overflow-visible">
        <defs>
          <linearGradient id="splash-ring" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#2b62d9" />
            <stop offset="0.55" stopColor="#3fb0ff" />
            <stop offset="1" stopColor="#8fe3ff" />
          </linearGradient>
        </defs>
        <motion.circle
          cx="100"
          cy="100"
          r="92"
          fill="none"
          stroke="url(#splash-ring)"
          strokeWidth="1.4"
          strokeLinecap="round"
          style={{ filter: "drop-shadow(0 0 6px rgba(143,227,255,0.75))" }}
          initial={{ pathLength: 0, opacity: 0 }}
          animate={{ pathLength: stage >= 2 ? 1 : 0, opacity: stage >= 2 ? 1 : 0 }}
          transition={{ duration: calm ? 0.2 : 1.1, ease: [0.4, 0, 0.2, 1] }}
        />
      </svg>

      {/* mark + words */}
      <div className="pointer-events-none relative flex flex-col items-center gap-4">
        <motion.div
          initial={{ opacity: 0, scale: 0.6, rotate: -90 }}
          animate={{ opacity: stage >= 1 ? 1 : 0, scale: stage >= 1 ? 1 : 0.6, rotate: stage >= 1 ? 0 : -90 }}
          transition={{ duration: 1.1, ease: [0.4, 0, 0.2, 1] }}
        >
          <LogoMark size={64} />
        </motion.div>
        <motion.p
          className="text-[11px] font-semibold tracking-[0.42em] text-text uppercase"
          initial={{ opacity: 0, letterSpacing: "0.6em" }}
          animate={{ opacity: stage >= 1 ? 1 : 0, letterSpacing: stage >= 1 ? "0.42em" : "0.6em" }}
          transition={{ duration: 1.2, ease: "easeOut" }}
        >
          Reset the moment.
        </motion.p>
      </div>
    </motion.div>
  );
}
