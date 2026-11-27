"use client";

import { AnimatePresence, motion, useSpring } from "motion/react";
import { useEffect, useMemo, useRef, useState } from "react";
import { PillarShape } from "@/components/brand/PillarShape";
import { IconButton } from "@/components/ui/Button";
import { MuteToggle } from "@/components/ui/Controls";
import { IconClose } from "@/components/ui/icons";
import { stageGlow } from "@/components/ui/Layout";
import { RingGauge } from "@/components/ui/RingDial";
import type { FlowExperience } from "@/content/types";
import { FlowEngine } from "@/engines/flow/FlowEngine";
import { createScene } from "@/engines/flow/scenes";
import { SessionRunner, useRunnerStatus } from "@/engines/session/SessionRunner";
import { audio } from "@/lib/audio";
import { useCalmMotion, useWakeLock, vibrate } from "@/lib/device";
import { clock } from "@/lib/format";

interface Props {
  exp: FlowExperience;
  duration: number;
  onFinish: (elapsedSec: number, completed: boolean) => void;
}

/**
 * FLOW session: a full-screen canvas scene, a silent companion presence, and sound
 * that responds to touch. Visuals settle during the last seconds, then completion.
 */
export function FlowSession({ exp, duration, onFinish }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const runner = useMemo(() => new SessionRunner(duration, 8), [duration]);
  const status = useRunnerStatus(runner);
  const calm = useCalmMotion();
  const [remaining, setRemaining] = useState(duration);
  const [hint, setHint] = useState(true);
  const finishRef = useRef(onFinish);
  finishRef.current = onFinish;

  // companion presence: drifts home, follows the finger with a soft lag
  const fx = useSpring(0, { stiffness: 26, damping: 11 });
  const fy = useSpring(0, { stiffness: 26, damping: 11 });
  const homeTimer = useRef<number>(0);
  const trailRef = useRef<HTMLCanvasElement>(null);
  // inflates while pressed, deflates on release
  const press = useSpring(1, { stiffness: 260, damping: 14 });

  useWakeLock(status === "running" || status === "settling");

  useEffect(() => {
    const canvas = canvasRef.current;
    const stage = stageRef.current;
    if (!canvas || !stage) return;

    const goHome = () => {
      const r = stage.getBoundingClientRect();
      fx.set(r.width / 2);
      fy.set(r.height * 0.86);
    };
    goHome();

    let tapCount = 0;
    const engine = new FlowEngine(canvas, createScene(exp.scene), {
      reduce: calm,
      onTap: () => {
        audio.bell(exp.audio.preset, tapCount++, { gain: 0.09, release: 2.6 });
        vibrate(10);
      },
      onPointer: (x, y, down) => {
        window.clearTimeout(homeTimer.current);
        press.set(down ? 1.28 : 1);
        if (down) {
          fx.set(x + 34);
          fy.set(y - 64);
        } else {
          homeTimer.current = window.setTimeout(goHome, 1600);
        }
      },
    });

    audio.startBed(exp.audio.preset);
    audio.setSwell(0.35, 1);
    runner.start();
    engine.start();

    // colour trail behind the floating orb
    const trail = trailRef.current;
    const tg = trail?.getContext("2d") ?? null;
    const history: { x: number; y: number }[] = [];
    const sizeTrail = () => {
      if (!trail) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      trail.width = Math.round(trail.clientWidth * dpr);
      trail.height = Math.round(trail.clientHeight * dpr);
      tg?.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    sizeTrail();
    window.addEventListener("resize", sizeTrail);
    const drawTrail = () => {
      if (!trail || !tg) return;
      history.push({ x: fx.get(), y: fy.get() });
      if (history.length > 34) history.shift();
      tg.clearRect(0, 0, trail.clientWidth, trail.clientHeight);
      tg.globalCompositeOperation = "lighter";
      const n = history.length;
      for (let i = 0; i < n; i++) {
        const t = i / n;
        const pt = history[i];
        const r = 6 + 22 * t;
        const hue = 285 - 50 * (1 - t); // magenta tail → lavender head
        const grd = tg.createRadialGradient(pt.x, pt.y, 0, pt.x, pt.y, r);
        grd.addColorStop(0, `hsla(${hue}, 95%, 72%, ${0.42 * t})`);
        grd.addColorStop(1, `hsla(${hue}, 90%, 60%, 0)`);
        tg.fillStyle = grd;
        tg.beginPath();
        tg.arc(pt.x, pt.y, r, 0, Math.PI * 2);
        tg.fill();
      }
      tg.globalCompositeOperation = "source-over";
    };

    let raf = 0;
    let lastAudio = 0;
    let lastRemaining = -1;
    let done = false;
    const hintTimer = window.setTimeout(() => setHint(false), 4500);

    const frame = (now: number) => {
      runner.tick();
      drawTrail();
      const settle = runner.settleProgress();
      engine.setSettle(settle);

      if (now - lastAudio > 80) {
        const act = engine.activity();
        audio.setSwell((0.3 + 0.55 * act) * (1 - settle * 0.7), 0.25);
        audio.setTexture((0.06 + 0.7 * act) * (1 - settle));
        lastAudio = now;
      }
      const rem = Math.ceil(runner.remaining());
      if (rem !== lastRemaining) {
        lastRemaining = rem;
        setRemaining(rem);
      }
      if (runner.status === "complete" && !done) {
        done = true;
        audio.setTexture(0);
        audio.stopBed(3);
        finishRef.current(runner.elapsed(), true);
        return;
      }
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(raf);
      window.clearTimeout(hintTimer);
      window.clearTimeout(homeTimer.current);
      window.removeEventListener("resize", sizeTrail);
      engine.destroy();
      if (!done) {
        audio.setTexture(0);
        audio.stopBed(1.2);
      }
    };
  }, [runner, exp, calm, fx, fy, press]);

  const exit = () => {
    runner.exit();
    audio.setTexture(0);
    audio.stopBed(1.2);
    onFinish(runner.elapsed(), false);
  };

  return (
    <main ref={stageRef} className="fixed inset-0 overflow-hidden bg-ink">
      <canvas
        ref={canvasRef}
        className="absolute inset-0 h-full w-full touch-none"
        aria-label={`${exp.name}. ${exp.hint}`}
        role="img"
      />

      {/* stage glow over the scene, so the canvas never sits on flat black */}
      <div aria-hidden className="pointer-events-none absolute inset-0 mix-blend-screen" style={{ background: stageGlow(exp.pillar) }} />

      {/* colour trail + a floating gummy sphere: a quiet presence, no face */}
      <canvas ref={trailRef} className="pointer-events-none absolute inset-0 h-full w-full" aria-hidden />
      <motion.div className="pointer-events-none absolute top-0 left-0 -mt-6 -ml-6" style={{ x: fx, y: fy, scale: press }}>
        <PillarShape shape="circle" size={48} />
      </motion.div>

      <header className="pointer-events-none absolute inset-x-0 top-0 mx-auto flex h-14 max-w-[440px] items-center justify-between px-5 pt-[max(env(safe-area-inset-top),16px)] box-content">
        <div className="pointer-events-auto opacity-70 hover:opacity-100">
          <IconButton label="End session" onClick={exit}>
            <IconClose />
          </IconButton>
        </div>
        <div className="pointer-events-none mt-3" aria-label="Time remaining">
          <RingGauge progress={1 - remaining / duration} tone="flow" size={64} stroke={22}>
            <span className="text-[11px] font-bold tabular-nums text-text/90">
              {status === "settling" ? "··" : clock(remaining)}
            </span>
          </RingGauge>
        </div>
        <div className="pointer-events-auto opacity-70 hover:opacity-100">
          <MuteToggle />
        </div>
      </header>

      <AnimatePresence>
        {hint && (
          <motion.p
            className="label pointer-events-none absolute inset-x-0 bottom-[max(env(safe-area-inset-bottom),28px)] mx-auto max-w-xs px-6 text-center leading-relaxed text-text"
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.8 }}
          >
            {exp.hint}
          </motion.p>
        )}
      </AnimatePresence>
    </main>
  );
}
