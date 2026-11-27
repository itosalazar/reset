"use client";

import { motion, useMotionValue, useSpring, useTransform, type MotionValue } from "motion/react";
import { useEffect, useId, useRef, type KeyboardEvent, type PointerEvent, type ReactNode } from "react";
import { vibrate } from "@/lib/device";
import { PALETTES, type PaletteId } from "@/lib/pillars";

/**
 * Horseshoe ring slider (ref_ui17, top-left): a thick track open at the bottom, a coloured
 * fill, a circular knob and the value large in the centre.
 *  • `RingDial`  — the knob follows the finger softly, then glides onto the nearest value
 *  • `RingGauge` — session progress on the same ring, any content in the centre
 */

const C = 120;
const R = 96;
const START = 135; // degrees, screen coords (0 = right, clockwise)
const SWEEP = 270;

const rad = (d: number) => (d * Math.PI) / 180;
const at = (deg: number, r = R): [number, number] => [C + r * Math.cos(rad(deg)), C + r * Math.sin(rad(deg))];

function arcPath(from: number, to: number): string {
  const [x1, y1] = at(from);
  if (to - from < 0.3) return `M${x1.toFixed(2)} ${y1.toFixed(2)}`;
  const [x2, y2] = at(to);
  const large = to - from > 180 ? 1 : 0;
  return `M${x1.toFixed(2)} ${y1.toFixed(2)} A${R} ${R} 0 ${large} 1 ${x2.toFixed(2)} ${y2.toFixed(2)}`;
}

const clamp01 = (f: number) => Math.min(1, Math.max(0, f));

function Ring({ tone, fraction, stroke = 16 }: { tone: PaletteId; fraction: MotionValue<number>; stroke?: number }) {
  const id = useId().replace(/:/g, "");
  const p = PALETTES[tone];
  const fillD = useTransform(fraction, (f) => arcPath(START, START + SWEEP * clamp01(f)));
  const kx = useTransform(fraction, (f) => at(START + SWEEP * clamp01(f))[0]);
  const ky = useTransform(fraction, (f) => at(START + SWEEP * clamp01(f))[1]);
  return (
    <>
      <defs>
        {/* fill: deep rim colour at the start, bright main colour toward the knob */}
        <linearGradient id={`${id}-fill`} x1="0" y1="1" x2="0.7" y2="0">
          <stop offset="0" stopColor={p.rim} />
          <stop offset="1" stopColor={p.main} />
        </linearGradient>
        {/* knob: a glass orb — white-hot core, pillar colour, deeper rim */}
        <radialGradient id={`${id}-knob`} cx="0.48" cy="0.46" r="0.56">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset="0.2" stopColor="#ffffff" stopOpacity="0.95" />
          <stop offset="0.46" stopColor={p.main} />
          <stop offset="0.82" stopColor={p.rim} />
          <stop offset="1" stopColor={p.rim} />
        </radialGradient>
      </defs>
      <path d={arcPath(START, START + SWEEP)} fill="none" stroke="rgba(255,255,255,0.12)" strokeWidth={stroke} strokeLinecap="round" />
      <motion.path
        d={fillD}
        fill="none"
        stroke={`url(#${id}-fill)`}
        strokeWidth={stroke}
        strokeLinecap="round"
        style={{ filter: `drop-shadow(0 0 8px ${p.main}55)` }}
      />
      <motion.circle
        cx={kx}
        cy={ky}
        r={stroke * 1.25}
        fill={`url(#${id}-knob)`}
        stroke="#ffffff"
        strokeOpacity={0.55}
        strokeWidth={2.5}
        style={{ filter: `drop-shadow(0 0 10px ${p.main}) drop-shadow(0 0 4px ${p.main}aa)` }}
      />
    </>
  );
}

interface DialProps {
  values: number[];
  value: number;
  onChange: (v: number) => void;
  format: (v: number) => string;
  unit?: string;
  label: string;
  tone?: PaletteId;
  size?: number;
}

export function RingDial({ values, value, onChange, format, unit, label, tone = "moment", size = 230 }: DialProps) {
  const svgRef = useRef<SVGSVGElement>(null);
  const dragging = useRef(false);
  const index = Math.max(0, values.indexOf(value));
  const fractionOf = (i: number) => (values.length === 1 ? 1 : i / (values.length - 1));

  // target follows the finger; the spring makes the knob trail it softly
  const target = useMotionValue(fractionOf(index));
  const soft = useSpring(target, { stiffness: 140, damping: 20, mass: 0.9 });

  useEffect(() => {
    if (!dragging.current) target.set(fractionOf(index));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [index, target]);

  const nearest = (f: number) => {
    let best = 0;
    values.forEach((_, i) => {
      if (Math.abs(fractionOf(i) - f) < Math.abs(fractionOf(best) - f)) best = i;
    });
    return best;
  };

  const fractionAt = (clientX: number, clientY: number) => {
    const svg = svgRef.current;
    if (!svg) return target.get();
    const rect = svg.getBoundingClientRect();
    const x = ((clientX - rect.left) / rect.width) * 240;
    const y = ((clientY - rect.top) / rect.height) * 240;
    let deg = (Math.atan2(y - C, x - C) * 180) / Math.PI; // -180..180
    if (deg < 0) deg += 360;
    if (deg < START - 45) deg += 360; // bottom-right of the ring lies past 360°
    return clamp01((deg - START) / SWEEP);
  };

  const follow = (clientX: number, clientY: number) => {
    const f = fractionAt(clientX, clientY);
    target.set(f);
    const best = nearest(f);
    if (values[best] !== value) {
      vibrate(6);
      onChange(values[best]);
    }
  };

  const onPointerDown = (e: PointerEvent<SVGSVGElement>) => {
    dragging.current = true;
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      /* pointer already gone */
    }
    follow(e.clientX, e.clientY);
  };
  const onPointerMove = (e: PointerEvent<SVGSVGElement>) => {
    if (dragging.current) follow(e.clientX, e.clientY);
  };
  const onPointerUp = () => {
    if (!dragging.current) return;
    dragging.current = false;
    // glide onto the nearest value
    target.set(fractionOf(nearest(target.get())));
  };
  const onKeyDown = (e: KeyboardEvent<SVGSVGElement>) => {
    if (e.key === "ArrowRight" || e.key === "ArrowUp") {
      e.preventDefault();
      onChange(values[Math.min(values.length - 1, index + 1)]);
    } else if (e.key === "ArrowLeft" || e.key === "ArrowDown") {
      e.preventDefault();
      onChange(values[Math.max(0, index - 1)]);
    }
  };

  return (
    <div className="relative mx-auto" style={{ width: size, height: size }}>
      <svg
        ref={svgRef}
        viewBox="0 0 240 240"
        className="absolute inset-0 h-full w-full cursor-grab touch-none select-none overflow-visible active:cursor-grabbing"
        role="slider"
        tabIndex={0}
        aria-label={label}
        aria-valuemin={values[0]}
        aria-valuemax={values[values.length - 1]}
        aria-valuenow={value}
        aria-valuetext={`${format(value)} ${unit ?? ""}`.trim()}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
        onKeyDown={onKeyDown}
      >
        <Ring tone={tone} fraction={soft} />
        {values.map((v, i) => {
          const [x, y] = at(START + SWEEP * fractionOf(i), R - 24);
          return (
            <text
              key={v}
              x={x}
              y={y + 4}
              textAnchor="middle"
              fontSize={11}
              fontWeight={i === index ? 800 : 600}
              fill="#ffffff"
              fillOpacity={i === index ? 0.95 : 0.4}
              fontFamily="var(--font-montserrat), sans-serif"
            >
              {format(v)}
            </text>
          );
        })}
      </svg>
      <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
        <motion.span
          key={value}
          className="numeral text-[76px]"
          initial={{ opacity: 0, y: 6, scale: 0.96 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.3 }}
        >
          {format(value)}
        </motion.span>
        {unit && <span className="label mt-2">{unit}</span>}
      </div>
    </div>
  );
}

/** Session progress on the same ring; content (time, buttons) sits in the centre. */
export function RingGauge({
  progress,
  tone = "moment",
  size = 200,
  stroke = 14,
  children,
}: {
  progress: number;
  tone?: PaletteId;
  size?: number;
  stroke?: number;
  children?: ReactNode;
}) {
  const target = useMotionValue(progress);
  const soft = useSpring(target, { stiffness: 80, damping: 20 });
  useEffect(() => {
    target.set(progress);
  }, [progress, target]);
  return (
    <div className="relative mx-auto" style={{ width: size, height: size }}>
      <svg viewBox="0 0 240 240" className="absolute inset-0 h-full w-full overflow-visible" aria-hidden>
        <Ring tone={tone} fraction={soft} stroke={stroke} />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">{children}</div>
    </div>
  );
}
