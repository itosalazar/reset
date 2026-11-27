"use client";

import { AnimatePresence, motion, useMotionValue, useSpring, useTransform, type MotionValue } from "motion/react";
import { useEffect, useMemo, useRef, useState } from "react";
import { Companion } from "@/components/companion/Companion";
import { IconButton, IconOrb } from "@/components/ui/Button";
import { RingGauge } from "@/components/ui/RingDial";
import { PillarShape } from "@/components/brand/PillarShape";
import { MuteToggle } from "@/components/ui/Controls";
import { IconClose, IconPause, IconPlay } from "@/components/ui/icons";
import { Stage } from "@/components/ui/Layout";
import { PHASE_LABELS } from "@/content/messages";
import type { BreathingExercise } from "@/content/types";
import { breathAt } from "@/engines/breathing/breath";
import { SessionRunner, useRunnerStatus } from "@/engines/session/SessionRunner";
import { audio } from "@/lib/audio";
import { useCalmMotion, useWakeLock, vibrate } from "@/lib/device";
import { clock } from "@/lib/format";
import { PALETTES, PILLAR_SHAPE, hexA, type PaletteId } from "@/lib/pillars";

interface Props {
  exp: BreathingExercise;
  duration: number;
  onFinish: (elapsedSec: number, completed: boolean) => void;
}

/**
 * MOMENT breathing session.
 * One breath level (0..1) drives everything: the companion's glow, the concentric rings
 * (ref4.gif) and the pad's swell — so it can be followed with eyes closed.
 */
export function BreathingSession({ exp, duration, onFinish }: Props) {
  const runner = useMemo(() => new SessionRunner(duration, 4), [duration]);
  const status = useRunnerStatus(runner);
  const level = useMotionValue(0);
  const calm = useCalmMotion();
  const [phaseIndex, setPhaseIndex] = useState(0);
  const [display, setDisplay] = useState({ remaining: duration, phaseLeft: exp.phases[0].seconds });
  const finishRef = useRef(onFinish);
  finishRef.current = onFinish;

  useWakeLock(status === "running" || status === "paused" || status === "settling");

  useEffect(() => {
    audio.startBed(exp.audio.preset);
    runner.start();
    audio.bell(exp.audio.preset, 0, { gain: 0.1 });

    let raf = 0;
    let lastIndex = 0;
    let lastRemaining = -1;
    let lastPhaseLeft = -1;
    let lastAudio = 0;
    let settling = false;
    let done = false;

    const frame = (now: number) => {
      runner.tick();
      const st = runner.status;

      if (st === "running") {
        const b = breathAt(exp.phases, runner.elapsed());
        level.set(b.level);
        if (now - lastAudio > 60) {
          audio.setSwell(b.level, 0.12);
          lastAudio = now;
        }
        if (b.index !== lastIndex) {
          lastIndex = b.index;
          setPhaseIndex(b.index);
          const t = b.phase.type;
          if (t === "inhale" || t === "sip") audio.bell(exp.audio.preset, 0, { gain: 0.08 });
          else if (t === "exhale") audio.bell(exp.audio.preset, 2, { gain: 0.08 });
          else audio.bell(exp.audio.preset, 1, { gain: 0.04, release: 1.4 });
          vibrate(t === "hold" || t === "rest" ? 6 : 14);
        }
        const remaining = Math.ceil(runner.remaining());
        const phaseLeft = Math.ceil(b.secondsLeft);
        if (remaining !== lastRemaining || phaseLeft !== lastPhaseLeft) {
          lastRemaining = remaining;
          lastPhaseLeft = phaseLeft;
          setDisplay({ remaining, phaseLeft });
        }
      } else if (st === "settling") {
        if (!settling) {
          settling = true;
          setPhaseIndex(-1);
          setDisplay({ remaining: 0, phaseLeft: 0 });
          audio.setSwell(0.5, 1.2);
        }
        level.set(level.get() + (0.45 - level.get()) * 0.04);
      } else if (st === "complete" && !done) {
        done = true;
        audio.stopBed(3);
        finishRef.current(runner.elapsed(), true);
        return;
      }
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(raf);
      // leaving mid-session (e.g. browser back) must not leave the pad playing
      if (!done) audio.stopBed(1.2);
    };
  }, [runner, exp, level]);

  const togglePause = () => {
    audio.unlock();
    if (runner.status === "running") {
      runner.pause();
      audio.setSwell(0.15, 0.8);
    } else if (runner.status === "paused") {
      runner.resume();
    }
  };

  const exit = () => {
    runner.exit();
    audio.stopBed(1.2);
    onFinish(runner.elapsed(), false);
  };

  const phase = phaseIndex >= 0 ? exp.phases[phaseIndex] : null;
  const label =
    status === "paused" ? "Paused" : phase ? PHASE_LABELS[phase.type] : "Let your breath return to normal";
  const progress = 1 - display.remaining / duration;

  return (
    <main className="relative flex min-h-dvh flex-col overflow-hidden px-5 pt-[max(env(safe-area-inset-top),16px)] pb-[max(env(safe-area-inset-bottom),16px)]">
      <Stage palette={exp.pillar} />

      <header className="relative z-10 flex h-14 items-center justify-between">
        <IconButton label="End session" onClick={exit}>
          <IconClose />
        </IconButton>
        <span className="label flex items-center gap-2 text-text">
          <PillarShape shape={PILLAR_SHAPE[exp.pillar]} size={22} glow={false} />
          {exp.name}
        </span>
        <MuteToggle />
      </header>

      <div className="flex flex-1 flex-col items-center justify-center">
        <BreathRings level={level} palette={exp.pillar} calm={calm} holding={status === "running" && phase?.type === "hold"}>
          <Companion
            state="breathing"
            palette={exp.pillar}
            size={212}
            level={level}
            interactiveMark={false}
            label="Companion breathing with you"
          />
        </BreathRings>

        <div className="relative z-10 -mt-2 flex h-[76px] flex-col items-center" aria-live="polite">
          <AnimatePresence mode="wait">
            <motion.p
              key={label}
              className="text-center text-[32px] leading-tight font-bold tracking-[-0.03em] text-balance"
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.45 }}
            >
              {label}
            </motion.p>
          </AnimatePresence>
          {phase && status === "running" && (
            <span className="mt-1 text-[20px] font-semibold tabular-nums text-dim" aria-hidden>
              {display.phaseLeft}
            </span>
          )}
        </div>
      </div>

      <footer className="relative z-10 flex flex-col items-center">
        <RingGauge progress={progress} tone={exp.pillar} size={176} stroke={15}>
          <span className="numeral -mt-3 text-[46px]" aria-label="Time remaining">
            {clock(display.remaining)}
          </span>
          <span className="label mt-1">remaining</span>
        </RingGauge>
        <button
          type="button"
          onClick={togglePause}
          aria-label={status === "paused" ? "Resume" : "Pause"}
          className="absolute bottom-0 left-1/2 -translate-x-1/2 translate-y-1 transition active:scale-95"
        >
          <IconOrb tone={exp.pillar} size={48}>
            {status === "paused" ? <IconPlay /> : <IconPause />}
          </IconOrb>
        </button>
      </footer>
    </main>
  );
}

/**
 * Concentric aura rings (ref4.gif), exaggerated: on the exhale they push out to the edges of
 * the screen, on the inhale they gather back around the companion, and on a hold they beat
 * softly and slowly, like a resting heart. Each ring moves on its own: its own reach, its own spring (so some trail
 * behind), a slow drift off-centre and a heartbeat that ripples outward ring by ring.
 * Every ring is a radial fade, so the edges are soft.
 */
function BreathRings({
  level,
  palette,
  calm,
  holding,
  children,
}: {
  level: MotionValue<number>;
  palette: PaletteId;
  calm: boolean;
  holding: boolean;
  children: React.ReactNode;
}) {
  const p = PALETTES[palette];
  const rings = useMemo(() => ringSpecs(p), [p]);
  return (
    <div className="relative grid size-[min(90vw,360px)] place-items-center">
      {rings.map((r, i) => (
        <Ring key={i} spec={r} index={i} level={level} calm={calm} holding={holding} />
      ))}
      <div className="relative -mt-6">{children}</div>
    </div>
  );
}

interface RingSpec {
  /** size at rest, as a fraction of the aura box */
  k: number;
  /** how far it travels toward the screen edges on the exhale */
  reach: number;
  /** translucent body of the ring — stacked bodies darken toward the centre */
  fill: string;
  /** soft glowing rim that makes each ring readable (ref: rings with luminous edges) */
  rim: string;
  /** spring: lower stiffness = trails further behind the breath */
  stiffness: number;
  damping: number;
  /** slow drift off-centre (px) and its period (s) */
  drift: [number, number];
  period: number;
}

const RING_COUNT = 5;
const DRIFTS: [number, number][] = [[8, -6], [-7, 7], [6, 6], [-4, -5], [0, 0]];

/**
 * Five rings, outer → inner (as in the reference). Every ring is a translucent dark-blue body
 * with a glowing rim; the bodies stack, so the aura deepens toward the companion. On the
 * exhale each ring travels a different distance, so the gaps between them open wide; the
 * inner core barely moves.
 */
function ringSpecs(p: (typeof PALETTES)[PaletteId]): RingSpec[] {
  return Array.from({ length: RING_COUNT }, (_, i) => {
    const t = i / (RING_COUNT - 1); // 0 outer → 1 inner
    return {
      k: 1.35 - 0.8 * t,
      reach: 1.3 - 1.1 * t,
      fill: t < 0.7 ? hexA(p.edge, 0.12) : hexA(p.core, 0.5 + 0.35 * (t - 0.7)),
      rim: hexA(p.main, 0.36 - 0.16 * t),
      stiffness: 20 + 90 * t * t,
      damping: 10 + 10 * t,
      drift: DRIFTS[i],
      period: 9 + i * 1.5,
    };
  });
}

function Ring({
  spec,
  index,
  level,
  calm,
  holding,
}: {
  spec: RingSpec;
  index: number;
  level: MotionValue<number>;
  calm: boolean;
  holding: boolean;
}) {
  // spread: 0 when the lungs are full (rings gathered around the companion), 1 when empty
  // (rings out at the edges)
  const target = useTransform(level, (l) => spec.k * (0.95 + (calm ? 0.25 : spec.reach) * (1 - l)));
  const scale = useSpring(target, calm ? { stiffness: 200, damping: 30 } : { stiffness: spec.stiffness, damping: spec.damping });
  const [dx, dy] = spec.drift;
  const beat = holding && !calm;
  // body → glowing rim → soft fade just outside it
  const background = `radial-gradient(closest-side, ${spec.fill} 0%, ${spec.fill} 76%, ${spec.rim} 92%, transparent 100%)`;
  return (
    // slow drift off-centre (never restarts)
    <motion.div
      className="absolute inset-0"
      animate={calm ? { x: 0, y: 0 } : { x: [0, dx, 0, -dx, 0], y: [0, dy, 0, -dy, 0] }}
      transition={{
        x: { duration: spec.period, repeat: Infinity, ease: "easeInOut" },
        y: { duration: spec.period * 1.3, repeat: Infinity, ease: "easeInOut" },
      }}
    >
      {/* soft, slow heartbeat on holds — outer rings beat a moment later, like a ripple */}
      <motion.div
        className="absolute inset-0"
        animate={{ scale: beat ? [1, 1.025, 1.006, 1.016, 1] : 1 }}
        transition={
          beat
            ? { duration: 2.2, times: [0, 0.18, 0.34, 0.5, 1], repeat: Infinity, ease: "easeInOut", delay: (RING_COUNT - 1 - index) * 0.08 }
            : { duration: 0.5 }
        }
      >
        <motion.div className="absolute inset-0 rounded-full" style={{ scale, background }} />
      </motion.div>
    </motion.div>
  );
}
