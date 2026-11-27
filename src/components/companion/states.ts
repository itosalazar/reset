/** Companion state system (brief §03): expression + pose + glow. It is always smiling. */

export type CompanionState =
  | "idle"
  | "breathing"
  | "listening"
  | "guiding"
  | "encouraging"
  | "resting"
  | "celebrating"
  | "exploring";

export type Eyes = "dot" | "wide" | "closed" | "happy" | "sleepy" | "sparkle";
/** smile = soft curve · grin = open smile · breath = opens and closes with the breath */
export type Mouth = "smile" | "grin" | "breath";
export type Arms = "rest" | "wave" | "up";

export interface StateSpec {
  eyes: Eyes;
  mouth: Mouth;
  arms: Arms;
  blush?: boolean;
  extra?: "zzz";
  tilt?: number;
  float: number;
  glow: [number, number];
  pulse: number;
  particles?: boolean;
  dim?: boolean;
  glance?: boolean;
}

export const STATES: Record<CompanionState, StateSpec> = {
  idle: { eyes: "dot", mouth: "smile", arms: "rest", float: 4, glow: [0.38, 0.68], pulse: 4.2, glance: true },
  breathing: { eyes: "closed", mouth: "breath", arms: "rest", float: 0, glow: [0.3, 0.9], pulse: 8 },
  listening: { eyes: "wide", mouth: "smile", arms: "rest", float: 3, glow: [0.5, 0.78], pulse: 3 },
  guiding: { eyes: "dot", mouth: "smile", arms: "wave", float: 4, glow: [0.45, 0.72], pulse: 4, glance: true },
  encouraging: { eyes: "happy", mouth: "grin", arms: "wave", blush: true, float: 5, glow: [0.55, 0.85], pulse: 2.6 },
  resting: { eyes: "sleepy", mouth: "smile", arms: "rest", extra: "zzz", float: 2, glow: [0.12, 0.3], pulse: 6, dim: true },
  celebrating: {
    eyes: "sparkle",
    mouth: "grin",
    arms: "up",
    blush: true,
    particles: true,
    float: 6,
    glow: [0.72, 1],
    pulse: 1.8,
  },
  exploring: { eyes: "dot", mouth: "smile", arms: "rest", float: 4, glow: [0.4, 0.7], pulse: 3, glance: true },
};
