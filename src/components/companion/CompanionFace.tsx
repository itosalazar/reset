"use client";

import { motion } from "motion/react";
import { useEffect, useId, useState } from "react";
import { useCalmMotion } from "@/lib/device";
import { PALETTES, type PaletteId } from "@/lib/pillars";

/**
 * Face mode (video pin4): just the head — a disc with a slowly rotating two-colour
 * gradient, a thin ring that can show progress, and the same minimal eyes.
 * Used at small sizes: header, FLOW, completion badge, app icon.
 */

interface Props {
  size?: number;
  palette?: PaletteId;
  /** 0..1 draws the ring as progress; undefined = plain ring */
  progress?: number;
  ring?: boolean;
  eyes?: "dot" | "happy";
  className?: string;
}

export function CompanionFace({ size = 48, palette = "home", progress, ring = true, eyes = "dot", className }: Props) {
  const p = PALETTES[palette];
  const id = useId().replace(/:/g, "");
  const calm = useCalmMotion();
  const [blink, setBlink] = useState(false);
  const [look, setLook] = useState(0);

  useEffect(() => {
    let alive = true;
    let timer: number;
    const loop = () => {
      timer = window.setTimeout(
        () => {
          if (!alive) return;
          setBlink(true);
          window.setTimeout(() => alive && setBlink(false), 130);
          if (!calm && Math.random() < 0.6) setLook(Math.round((Math.random() * 2 - 1) * 6));
          loop();
        },
        2400 + Math.random() * 3000,
      );
    };
    loop();
    return () => {
      alive = false;
      window.clearTimeout(timer);
    };
  }, [calm]);

  const inset = ring ? size * 0.13 : 0;

  return (
    <div className={`relative shrink-0 ${className ?? ""}`} style={{ width: size, height: size }} aria-hidden>
      {ring && (
        <svg viewBox="0 0 100 100" className="absolute inset-0 -rotate-90 overflow-visible">
          <defs>
            <linearGradient id={`${id}-ring`} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stopColor={p.rim} />
              <stop offset="1" stopColor={p.light} />
            </linearGradient>
          </defs>
          <circle cx="50" cy="50" r="47" fill="none" stroke="rgba(255,255,255,0.16)" strokeWidth="2" />
          <motion.circle
            cx="50"
            cy="50"
            r="47"
            fill="none"
            stroke={`url(#${id}-ring)`}
            strokeWidth="2.5"
            strokeLinecap="round"
            initial={false}
            animate={{ pathLength: progress ?? 1, opacity: progress === undefined ? 0.75 : 1 }}
            transition={{ duration: 0.6 }}
          />
        </svg>
      )}
      <div
        className="absolute overflow-hidden rounded-full"
        style={{ inset, boxShadow: `0 0 ${size * 0.35}px ${hexGlow(p.main)}` }}
      >
        <div
          className="spin-slow absolute -inset-1/4 blur-[3px]"
          style={{ background: `conic-gradient(from 0deg, ${p.main}, ${p.light}, ${p.main}, ${p.rim}, ${p.main})` }}
        />
        <div
          className="absolute inset-0"
          style={{ background: "radial-gradient(circle at 42% 35%, rgba(255,255,255,0.55), rgba(255,255,255,0) 55%)" }}
        />
        <motion.svg
          viewBox="0 0 100 100"
          className="absolute inset-0"
          animate={{ x: (look / 100) * (size - inset * 2) }}
          transition={{ type: "spring", stiffness: 60, damping: 14 }}
        >
          <motion.g
            animate={{ scaleY: blink && eyes === "dot" ? 0.1 : 1 }}
            transition={{ duration: 0.08 }}
            style={{ originX: 0.5, originY: 0.5 }}
          >
            {eyes === "dot" ? (
              <>
                <ellipse cx="38" cy="54" rx="5.5" ry="7.5" fill="#0b1426" />
                <ellipse cx="62" cy="54" rx="5.5" ry="7.5" fill="#0b1426" />
              </>
            ) : (
              <g fill="none" stroke="#0b1426" strokeWidth="4.5" strokeLinecap="round">
                <path d="M30 57 Q38 46 46 57" />
                <path d="M54 57 Q62 46 70 57" />
              </g>
            )}
          </motion.g>
        </motion.svg>
      </div>
    </div>
  );
}

function hexGlow(hex: string) {
  const n = parseInt(hex.slice(1), 16);
  return `rgba(${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255}, 0.45)`;
}
