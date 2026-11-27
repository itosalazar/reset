"use client";

import { AnimatePresence, animate, motion, useMotionValue, useTransform, type MotionValue } from "motion/react";
import { useEffect, useMemo, useRef, useState, type KeyboardEvent, type MouseEvent } from "react";
import { RING_ARROW, RING_PATH } from "@/components/brand/LogoMark";
import { audio } from "@/lib/audio";
import { useCalmMotion, vibrate } from "@/lib/device";
import { PALETTES, SHAPE_ORDER, hexA, type PaletteId, type ShapeId } from "@/lib/pillars";
import { Face } from "./Face";
import { headFor, headTransform, renderPath, type PoseId } from "./poses";
import { STATES, type CompanionState } from "./states";

/**
 * The companion — a soft, glowing 3D figure (rendered with Higgsfield from character_ref_03/04)
 * with a huge head, sitting cross-legged. A live SVG layer on top gives it its face, the
 * breathing smile, the RESET mark on its forehead (tap: ▲ ■ ● ♥ → mark) and a collar of
 * gummy pillar shapes. Glow, halo, floor light and breathing are animated around the render.
 */

// collar under the chin (viewBox 800 × 1000)
const COLLAR = { p0: [262, 672], p1: [394, 748], p2: [526, 672] } as const;
// forehead mark sits just above the eyes
const MARK = { x: 394, y: 296, size: 88 };
const BEAD = 70;

function bezier(t: number): [number, number] {
  const { p0, p1, p2 } = COLLAR;
  const u = 1 - t;
  return [u * u * p0[0] + 2 * u * t * p1[0] + t * t * p2[0], u * u * p0[1] + 2 * u * t * p1[1] + t * t * p2[1]];
}

type MarkKind = "logo" | ShapeId;
const MARK_SEQUENCE: MarkKind[] = [...SHAPE_ORDER.map((s) => s.shape), "logo"];

function ForeheadMark({ kind }: { kind: MarkKind }) {
  const { x, y, size } = MARK;
  if (kind === "logo") {
    const s = size / 100;
    return (
      <g transform={`translate(${x - size / 2} ${y - size / 2}) scale(${s})`} opacity={0.8}>
        <path d={RING_PATH} fill="none" stroke="#2a5fd6" strokeWidth={10} strokeLinecap="round" />
        <polygon points={RING_ARROW} fill="#2a5fd6" stroke="#2a5fd6" strokeWidth={2} strokeLinejoin="round" />
      </g>
    );
  }
  return <image href={`/shapes/${kind}.png`} x={x - size / 2} y={y - size / 2} width={size} height={size} />;
}

interface CompanionProps {
  state?: CompanionState;
  palette?: PaletteId;
  /** a body-only pose render (hello, pillar poses, goodbye); omit for the seated base render */
  pose?: PoseId;
  /** rendered width in px (height is 1.25×) */
  size?: number;
  /** external glow/breath level 0..1; if omitted the companion pulses on its own */
  level?: MotionValue<number>;
  appear?: boolean;
  interactiveMark?: boolean;
  /** load the render eagerly (main screens) */
  priority?: boolean;
  className?: string;
  label?: string;
}

export function Companion({
  state = "idle",
  palette = "home",
  pose,
  size = 160,
  level,
  appear = false,
  interactiveMark = true,
  priority = false,
  className,
  label = "Your companion",
}: CompanionProps) {
  const p = PALETTES[palette];
  const spec = STATES[state];
  const calm = useCalmMotion();
  const head = headFor(pose);
  const render = renderPath(palette, pose);

  // ── glow ───────────────────────────────────────────────
  const internal = useMotionValue(spec.glow[0]);
  const glow = level ?? internal;
  useEffect(() => {
    if (level) return;
    if (calm) {
      internal.set((spec.glow[0] + spec.glow[1]) / 2);
      return;
    }
    const controls = animate(internal, [spec.glow[0], spec.glow[1], spec.glow[0]], {
      duration: spec.pulse,
      repeat: Infinity,
      ease: "easeInOut",
    });
    return () => controls.stop();
  }, [level, calm, internal, spec.glow, spec.pulse]);

  const haloOpacity = useTransform(glow, (g) => 0.25 + 0.55 * g);
  const haloScale = useTransform(glow, (g) => 0.9 + 0.18 * g);
  const coreOpacity = useTransform(glow, (g) => 0.15 + 0.7 * g);
  const poolOpacity = useTransform(glow, (g) => 0.3 + 0.6 * g);
  const poolScale = useTransform(glow, (g) => 0.85 + 0.25 * g);
  const bodyScale = useTransform(glow, (g) => 0.98 + 0.04 * g);
  const brightness = useTransform(glow, (g) => `brightness(${(0.9 + 0.25 * g).toFixed(3)}) saturate(${(1 + 0.1 * g).toFixed(3)})`);

  // ── blink & glance ─────────────────────────────────────
  const [blink, setBlink] = useState(false);
  const [lookX, setLookX] = useState(0);
  useEffect(() => {
    let alive = true;
    let timer: number;
    const schedule = () => {
      timer = window.setTimeout(
        () => {
          if (!alive) return;
          setBlink(true);
          window.setTimeout(() => alive && setBlink(false), 140);
          if (spec.glance && !calm && Math.random() < 0.5) setLookX(Math.round((Math.random() * 2 - 1) * 4));
          schedule();
        },
        2600 + Math.random() * 3400,
      );
    };
    schedule();
    return () => {
      alive = false;
      window.clearTimeout(timer);
    };
  }, [spec.glance, calm]);
  useEffect(() => {
    if (!spec.glance) setLookX(0);
  }, [spec.glance]);

  // ── forehead mark: ▲ ■ ● ♥ → mark ──────────────────────
  const [mark, setMark] = useState<MarkKind>("logo");
  const cycling = useRef(false);
  const timers = useRef<number[]>([]);
  useEffect(() => () => timers.current.forEach(window.clearTimeout), []);
  const cycleMark = (e: MouseEvent | KeyboardEvent) => {
    e.stopPropagation();
    e.preventDefault();
    if (cycling.current) return;
    cycling.current = true;
    audio.unlock();
    MARK_SEQUENCE.forEach((kind, i) => {
      timers.current.push(
        window.setTimeout(
          () => {
            setMark(kind);
            vibrate(8);
            audio.bell("home", i, { gain: 0.07, release: 1.4 });
            if (i === MARK_SEQUENCE.length - 1) cycling.current = false;
          },
          i * 320,
        ),
      );
    });
  };

  const particles = useMemo(
    () =>
      Array.from({ length: 12 }, (_, i) => {
        const a = (i / 12) * Math.PI * 2 + (i % 2) * 0.2;
        const d = 380 + (i % 3) * 70;
        return { x: 400 + Math.cos(a) * d, y: 470 + Math.sin(a) * d * 0.85, r: 9 + (i % 3) * 5, delay: (i % 4) * 0.12 };
      }),
    [],
  );
  const beads = useMemo(() => SHAPE_ORDER.map((s, i) => ({ ...s, at: bezier(0.17 + i * 0.22) })), []);
  const float = calm ? 0 : spec.float * (size / 160);

  return (
    <motion.div
      className={`relative ${className ?? ""}`}
      style={{ width: size, height: size * 1.25 }}
      role="group"
      aria-label={label}
      initial={appear ? { opacity: 0, scale: 0.15, filter: "blur(14px)" } : false}
      animate={{ opacity: spec.dim ? 0.82 : 1, scale: 1, filter: "blur(0px)", rotate: spec.tilt ?? 0 }}
      transition={{ duration: appear ? 1.8 : 0.8, ease: [0.4, 0, 0.2, 1] }}
      whileTap={calm ? undefined : { scaleX: 1.04, scaleY: 0.95, transition: { type: "spring", stiffness: 400, damping: 12 } }}
    >
      {/* pool of light on the floor */}
      <motion.div
        aria-hidden
        className="absolute left-1/2 rounded-[50%]"
        style={{
          width: "96%",
          height: "11%",
          bottom: "-3%",
          x: "-50%",
          background: `radial-gradient(closest-side, ${hexA(p.main, 0.85)}, ${hexA(p.main, 0)})`,
          opacity: poolOpacity,
          scale: poolScale,
        }}
      />
      {/* halo behind the head */}
      <motion.div
        aria-hidden
        className="absolute rounded-full"
        style={{
          left: `${((head.cx - head.r * 1.16) / 800) * 100}%`,
          top: `${((head.cy - head.r * 1.2) / 1000) * 100}%`,
          width: `${((head.r * 2.32) / 800) * 100}%`,
          height: `${((head.r * 2.4) / 1000) * 100}%`,
          background: `radial-gradient(closest-side, ${hexA(p.main, 0.75)}, ${hexA(p.main, 0.25)} 55%, ${hexA(p.main, 0)})`,
          filter: "blur(18px)",
          opacity: haloOpacity,
          scale: haloScale,
        }}
      />

      <motion.div
        className="absolute inset-0"
        animate={float ? { y: [0, -float, 0] } : { y: 0 }}
        transition={float ? { duration: 4.5, repeat: Infinity, ease: "easeInOut" } : { duration: 0.6 }}
      >
        <motion.div className="absolute inset-0" style={{ scale: bodyScale, originX: 0.5, originY: 1, filter: brightness }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={`${render}-360.png`}
            srcSet={`${render}-360.png 360w, ${render}-720.png 720w`}
            sizes={`${Math.round(size)}px`}
            alt=""
            draggable={false}
            loading={priority ? "eager" : "lazy"}
            fetchPriority={priority ? "high" : "auto"}
            decoding="async"
            className="pointer-events-none absolute inset-0 h-full w-full select-none object-contain"
          />
          {/* inner light that swells with the breath */}
          <motion.div
            aria-hidden
            className="absolute rounded-full mix-blend-screen"
            style={{
              left: `${((head.cx - head.r * 0.7) / 800) * 100}%`,
              top: `${((head.cy - head.r * 0.75) / 1000) * 100}%`,
              width: `${((head.r * 1.4) / 800) * 100}%`,
              height: `${((head.r * 1.4) / 1000) * 100}%`,
              background: "radial-gradient(closest-side, rgba(255,255,255,0.75), rgba(255,255,255,0))",
              opacity: coreOpacity,
            }}
          />

          <svg viewBox="0 0 800 1000" className="absolute inset-0 h-full w-full overflow-visible">
            {/* face, collar and mark are drawn for the base head, then carried onto the pose's head */}
            <g transform={headTransform(pose)}>
            {/* collar of gummy pillar shapes */}
            <path
              d={`M${COLLAR.p0[0]} ${COLLAR.p0[1]} Q${COLLAR.p1[0]} ${COLLAR.p1[1]} ${COLLAR.p2[0]} ${COLLAR.p2[1]}`}
              fill="none"
              stroke="#ffffff"
              strokeOpacity={0.7}
              strokeWidth={5}
              strokeLinecap="round"
            />
            {beads.map((b) => (
              <image
                key={b.shape}
                href={`/shapes/${b.shape}.png`}
                x={b.at[0] - BEAD / 2}
                y={b.at[1] - BEAD / 2}
                width={BEAD}
                height={BEAD}
                style={{ filter: `drop-shadow(0 6px 8px ${hexA(PALETTES[b.pillar].rim, 0.5)})` }}
              />
            ))}

            <Face spec={spec} blink={blink} lookX={lookX} level={glow} />

            {/* forehead mark */}
            <AnimatePresence mode="popLayout" initial={false}>
              <motion.g
                key={mark}
                initial={{ scale: 0.2, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.2, opacity: 0 }}
                transition={{ type: "spring", stiffness: 500, damping: 22 }}
                style={{ originX: 0.5, originY: 0.5 }}
              >
                <ForeheadMark kind={mark} />
              </motion.g>
            </AnimatePresence>
            {interactiveMark && (
              <circle
                cx={MARK.x}
                cy={MARK.y}
                r={MARK.size * 0.75}
                fill="transparent"
                className="cursor-pointer outline-none focus-visible:stroke-accent focus-visible:[stroke-width:6]"
                role="button"
                tabIndex={0}
                aria-label="Tap the mark on the forehead"
                onClick={cycleMark}
                onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && cycleMark(e)}
              />
            )}
            </g>

            {spec.particles &&
              !calm &&
              particles.map((pt, i) => (
                <motion.circle
                  key={i}
                  r={pt.r}
                  fill={i % 2 ? p.light : "#ffffff"}
                  initial={{ cx: 400, cy: 470, opacity: 0 }}
                  animate={{ cx: [400, pt.x], cy: [470, pt.y], opacity: [0, 1, 0] }}
                  transition={{ duration: 1.6, delay: pt.delay, repeat: 2, repeatDelay: 0.6, ease: "easeOut" }}
                />
              ))}
          </svg>
        </motion.div>
      </motion.div>
    </motion.div>
  );
}
