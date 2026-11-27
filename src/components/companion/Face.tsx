"use client";

import { motion, useTransform, type MotionValue } from "motion/react";
import type { Eyes, Mouth, StateSpec } from "./states";

/**
 * Face layer drawn over the 3D render (viewBox 800 × 1000, same as the image).
 * Head centre (394, 343), radius ≈ 317. Minimal and always smiling.
 */

export const INK = "#0b1426";
export const HEAD = { cx: 394, cy: 343, r: 317 };
const EYE_Y = 408;
const EYES_X = [HEAD.cx - 92, HEAD.cx + 92];
const MOUTH_Y = 474;

function Eye({ kind, x }: { kind: Eyes; x: number }) {
  const y = EYE_Y;
  const stroke = { stroke: INK, strokeWidth: 11, strokeLinecap: "round" as const, fill: "none" };
  switch (kind) {
    case "dot":
      return <ellipse cx={x} cy={y} rx={19} ry={22} fill={INK} />;
    case "wide":
      return (
        <g>
          <ellipse cx={x} cy={y} rx={23} ry={27} fill={INK} />
          <circle cx={x + 7} cy={y - 9} r={6.5} fill="#ffffff" opacity={0.9} />
        </g>
      );
    case "closed":
      return <path d={`M${x - 25} ${y} Q${x} ${y + 20} ${x + 25} ${y}`} {...stroke} />;
    case "happy":
      return <path d={`M${x - 25} ${y + 8} Q${x} ${y - 24} ${x + 25} ${y + 8}`} {...stroke} />;
    case "sleepy":
      return <path d={`M${x - 25} ${y + 4} Q${x} ${y + 12} ${x + 25} ${y + 4}`} {...stroke} />;
    case "sparkle":
      return (
        <g>
          <ellipse cx={x} cy={y} rx={21} ry={24} fill={INK} />
          <path d={`M${x + 8} ${y - 20} l4 10 10 4 -10 4 -4 10 -4 -10 -10 -4 10 -4z`} fill="#ffffff" opacity={0.95} />
        </g>
      );
  }
}

/** Open smile whose depth follows the breath: a thin smile when empty, open when full. */
function breathMouth(l: number): string {
  const w = 30 + 12 * l;
  const depth = MOUTH_Y + 14 + 34 * l;
  return `M${HEAD.cx - w} ${MOUTH_Y} Q${HEAD.cx} ${MOUTH_Y + 9} ${HEAD.cx + w} ${MOUTH_Y} Q${HEAD.cx} ${depth} ${HEAD.cx - w} ${MOUTH_Y} Z`;
}

function MouthShape({ kind, level }: { kind: Mouth; level: MotionValue<number> }) {
  const d = useTransform(level, breathMouth);
  if (kind === "breath") return <motion.path d={d} fill={INK} />;
  if (kind === "grin") return <path d={breathMouth(0.85)} fill={INK} />;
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
  blushColor,
  level,
}: {
  spec: StateSpec;
  blink: boolean;
  lookX: number;
  blushColor: string;
  level: MotionValue<number>;
}) {
  const canBlink = spec.eyes === "dot" || spec.eyes === "wide" || spec.eyes === "sparkle";
  return (
    <g>
      {spec.blush && (
        <g opacity={0.45}>
          <ellipse cx={HEAD.cx - 168} cy={462} rx={36} ry={19} fill={blushColor} />
          <ellipse cx={HEAD.cx + 168} cy={462} rx={36} ry={19} fill={blushColor} />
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
