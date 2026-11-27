import type { BreathPhase } from "@/content/types";

/**
 * Breathing engine — pure maths, no rendering.
 * Given a phase pattern and elapsed time, where are we in the breath?
 */

export interface BreathState {
  index: number;
  phase: BreathPhase;
  /** 0..1 through the current phase */
  progress: number;
  /** breath level 0 (empty) … 1 (full) — drives glow, rings and sound */
  level: number;
  secondsLeft: number;
  cycle: number;
}

export function cycleLength(phases: BreathPhase[]): number {
  return phases.reduce((sum, p) => sum + p.seconds, 0);
}

const easeInOut = (p: number) => (1 - Math.cos(Math.PI * p)) / 2;

export function breathAt(phases: BreathPhase[], tSec: number): BreathState {
  const total = cycleLength(phases);
  const cycle = Math.floor(tSec / total);
  let t = tSec - cycle * total;

  let index = 0;
  while (index < phases.length - 1 && t >= phases[index].seconds) {
    t -= phases[index].seconds;
    index++;
  }

  const phase = phases[index];
  const progress = Math.min(1, Math.max(0, t / phase.seconds));
  const from = phases[(index - 1 + phases.length) % phases.length].to;
  const moving = phase.type === "inhale" || phase.type === "sip" || phase.type === "exhale";
  const level = moving ? from + (phase.to - from) * easeInOut(progress) : phase.to;

  return { index, phase, progress, level, secondsLeft: phase.seconds - t, cycle };
}
