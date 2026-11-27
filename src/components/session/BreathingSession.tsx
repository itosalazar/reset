"use client";

import { AnimatePresence, motion, useMotionValue, useTransform, type MotionValue } from "motion/react";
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
    <main className="relative flex min-h-dvh flex-col px-5 pt-[max(env(safe-area-inset-top),16px)] pb-[max(env(safe-area-inset-bottom),16px)]">
      <Stage palette={exp.pillar} />

      <header className="flex h-14 items-center justify-between">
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
        <BreathRings level={level} palette={exp.pillar} calm={calm}>
          <Companion
            state="breathing"
            palette={exp.pillar}
            size={212}
            level={level}
            interactiveMark={false}
            label="Companion breathing with you"
          />
        </BreathRings>

        <div className="-mt-2 flex h-[76px] flex-col items-center" aria-live="polite">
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

      <footer className="relative flex flex-col items-center">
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

/** Concentric rings that expand and contract with the breath (ref4.gif). */
function BreathRings({
  level,
  palette,
  calm,
  children,
}: {
  level: MotionValue<number>;
  palette: PaletteId;
  calm: boolean;
  children: React.ReactNode;
}) {
  const p = PALETTES[palette];
  const rings = [
    { k: 1.0, color: hexA(p.main, 0.05) },
    { k: 0.91, color: hexA(p.main, 0.08) },
    { k: 0.82, color: hexA(p.main, 0.12) },
    { k: 0.73, color: hexA(p.edge, 0.22) },
    { k: 0.64, color: hexA(p.edge, 0.3) },
    { k: 0.55, color: hexA(p.core, 0.85) },
    { k: 0.46, color: p.core },
  ];
  return (
    <div className="relative grid size-[min(90vw,360px)] place-items-center">
      {rings.map((r, i) => (
        <Ring key={i} k={r.k} lag={i} color={r.color} level={level} calm={calm} />
      ))}
      <div className="relative -mt-6">{children}</div>
    </div>
  );
}

function Ring({ k, lag, color, level, calm }: { k: number; lag: number; color: string; level: MotionValue<number>; calm: boolean }) {
  const scale = useTransform(level, (l) => {
    const eased = Math.pow(l, 1 + lag * 0.12);
    return k * (calm ? 0.8 + 0.2 * eased : 0.64 + 0.36 * eased);
  });
  return <motion.div className="absolute inset-0 rounded-full" style={{ scale, background: color }} />;
}

