"use client";

import { motion, useTransform, type MotionValue } from "motion/react";
import { useId } from "react";
import type { Eyes, Mouth, StateSpec } from "./states";

/**
 * Face layer drawn over the 3D render (viewBox 800 × 1000, same as the image).
 * Head centre (394, 343), radius ≈ 317. Minimal and always smiling: round eyes with no
 * shine, a soft warm blush and a mouth with rounded corners.
 */

export const INK = "#0b1426";
export const HEAD = { cx: 394, cy: 343, r: 317 };
/** Eye line — a little below the head's centre so the face sits low and soft. */
export const EYE_Y = 426;
const EYES_X = [HEAD.cx - 92, HEAD.cx + 92];
const MOUTH_Y = 492;
const BLUSH = { dx: 172, y: 482, rx: 58, ry: 38, color: "#ff8a6e" };

function Eye({ kind, x }: { kind: Eyes; x: number }) {
  const y = EYE_Y;
  const stroke = { stroke: INK, strokeWidth: 11, strokeLinecap: "round" as const, fill: "none" };
  switch (kind) {
    case "dot":
      return <circle cx={x} cy={y} r={21} fill={INK} />;
    case "wide":
    case "sparkle":
      return <circle cx={x} cy={y} r={25} fill={INK} />;
    case "closed":
      return <path d={`M${x - 25} ${y} Q${x} ${y + 20} ${x + 25} ${y}`} {...stroke} />;
    case "happy":
      return <path d={`M${x - 25} ${y + 8} Q${x} ${y - 24} ${x + 25} ${y + 8}`} {...stroke} />;
    case "sleepy":
      return <path d={`M${x - 25} ${y + 4} Q${x} ${y + 12} ${x + 25} ${y + 4}`} {...stroke} />;
  }
}

/**
 * Open smile whose depth follows the breath: a thin smile when empty, open when full.
 * It is filled and also stroked with a round join, so the corners are soft, never pointed.
 */
function breathMouth(l: number): string {
  const w = 26 + 12 * l;
  const depth = MOUTH_Y + 12 + 34 * l;
  return `M${HEAD.cx - w} ${MOUTH_Y} Q${HEAD.cx} ${MOUTH_Y + 9} ${HEAD.cx + w} ${MOUTH_Y} Q${HEAD.cx} ${depth} ${HEAD.cx - w} ${MOUTH_Y} Z`;
}

const SOFT = { fill: INK, stroke: INK, strokeWidth: 12, strokeLinejoin: "round" as const };

function MouthShape({ kind, level }: { kind: Mouth; level: MotionValue<number> }) {
  const d = useTransform(level, breathMouth);
  if (kind === "breath") return <motion.path d={d} {...SOFT} />;
  if (kind === "grin") return <path d={breathMouth(0.85)} {...SOFT} />;
  return (
    <path
      d={`M${HEAD.cx - 36} ${MOUTH_Y - 4} Q${HEAD.cx} ${MOUTH_Y + 28} ${HEAD.cx + 36} ${MOUTH_Y - 4}`}
      stroke={INK}
      strokeWidth={10}
      strokeLinecap="round"
      fill="none"
    />
  );
}

export function Face({
  spec,
  blink,
  lookX,
  level,
}: {
  spec: StateSpec;
  blink: boolean;
  lookX: number;
  level: MotionValue<number>;
}) {
  const id = useId().replace(/:/g, "");
  const canBlink = spec.eyes === "dot" || spec.eyes === "wide" || spec.eyes === "sparkle";
  return (
    <g>
      {spec.blush && (
        <g>
          <defs>
            <radialGradient id={`${id}-blush`}>
              <stop offset="0" stopColor={BLUSH.color} stopOpacity={0.75} />
              <stop offset="0.5" stopColor={BLUSH.color} stopOpacity={0.35} />
              <stop offset="1" stopColor={BLUSH.color} stopOpacity={0} />
            </radialGradient>
          </defs>
          <ellipse cx={HEAD.cx - BLUSH.dx} cy={BLUSH.y} rx={BLUSH.rx} ry={BLUSH.ry} fill={`url(#${id}-blush)`} />
          <ellipse cx={HEAD.cx + BLUSH.dx} cy={BLUSH.y} rx={BLUSH.rx} ry={BLUSH.ry} fill={`url(#${id}-blush)`} />
        </g>
      )}
      <motion.g animate={{ x: lookX * 4 }} transition={{ type: "spring", stiffness: 70, damping: 14 }}>
        <motion.g
          animate={{ scaleY: blink && canBlink ? 0.12 : 1 }}
          transition={{ duration: 0.09 }}
          style={{ originX: 0.5, originY: 0.5 }}
        >
          {EYES_X.map((x) => (
            <Eye key={x} kind={spec.eyes} x={x} />
          ))}
        </motion.g>
        <MouthShape kind={spec.mouth} level={level} />
      </motion.g>
      {spec.extra === "zzz" && (
        <motion.text
          x={650}
          y={110}
          fill="#ffffff"
          fontSize={64}
          fontWeight={800}
          fontFamily="var(--font-montserrat), sans-serif"
          animate={{ opacity: [0, 0.85, 0], y: [130, 70, 40] }}
          transition={{ duration: 3.2, repeat: Infinity, ease: "easeOut" }}
        >
          z
        </motion.text>
      )}
    </g>
  );
}
