import type { PillarId } from "@/lib/pillars";
import type { BreathingExercise, Experience, FlowExperience } from "./types";

/* ── MOMENT · breathing ───────────────────────────────────────────── */

const breathing: BreathingExercise[] = [
  {
    id: "box-breathing",
    pillar: "moment",
    engine: "breathing",
    name: "Box breathing",
    short: "Four even sides. Steady and simple.",
    description:
      "Breathe in, hold, breathe out, hold — four counts each. A steady rhythm gives your mind something to hold onto.",
    intro: "Let's make some space. Follow my light.",
    pattern: "4 · 4 · 4 · 4",
    phases: [
      { type: "inhale", seconds: 4, to: 1 },
      { type: "hold", seconds: 4, to: 1 },
      { type: "exhale", seconds: 4, to: 0 },
      { type: "hold", seconds: 4, to: 0 },
    ],
    durations: [60, 120, 180, 300],
    defaultDuration: 120,
    noHoldVariant: "even-breathing",
    safety: "Holds are short and optional. If holding feels uncomfortable, turn on “No holds”.",
    completionTag: "urge",
    audio: { preset: "moment" },
  },
  {
    id: "even-breathing",
    pillar: "moment",
    engine: "breathing",
    hidden: true,
    name: "Even breathing",
    short: "In and out, the same length. No holds.",
    description: "Breathe in for four, out for four. Nothing to hold.",
    intro: "Let's make some space. Follow my light.",
    pattern: "4 · 4",
    phases: [
      { type: "inhale", seconds: 4, to: 1 },
      { type: "exhale", seconds: 4, to: 0 },
    ],
    durations: [60, 120, 180, 300],
    defaultDuration: 120,
    completionTag: "urge",
    audio: { preset: "moment" },
  },
  {
    id: "extended-exhale",
    pillar: "moment",
    engine: "breathing",
    name: "Long exhale",
    short: "A longer breath out to slow everything down.",
    description:
      "Breathe in for four, out for six. A longer exhale tells your body it's safe to slow down.",
    intro: "Breathe in gently. Let the breath out be longer than the breath in.",
    pattern: "4 · 6",
    phases: [
      { type: "inhale", seconds: 4, to: 1 },
      { type: "exhale", seconds: 6, to: 0 },
    ],
    durations: [60, 120, 180, 300],
    defaultDuration: 120,
    completionTag: "calm",
    audio: { preset: "moment" },
  },
  {
    id: "physiological-sigh",
    pillar: "moment",
    engine: "breathing",
    name: "Double sigh",
    short: "Two breaths in, one long breath out. Fast relief.",
    description:
      "A full breath in through the nose, a small top-up, then one long, slow sigh out. One of the quickest ways to settle.",
    intro: "Breathe in fully, then take a little more. Then let it all go, slowly.",
    pattern: "2 + 1 · 6",
    phases: [
      { type: "inhale", seconds: 2, to: 0.78 },
      { type: "sip", seconds: 1, to: 1 },
      { type: "exhale", seconds: 6, to: 0 },
      { type: "rest", seconds: 2, to: 0 },
    ],
    durations: [60, 120, 180],
    defaultDuration: 60,
    safety: "Breathe gently. If you feel light-headed, stop and breathe normally.",
    completionTag: "urge",
    audio: { preset: "moment" },
  },
];

/* ── FLOW · interactive visuals ───────────────────────────────────── */

const flow: FlowExperience[] = [
  {
    id: "golden-spiral",
    pillar: "flow",
    engine: "flow",
    scene: "goldenSpiral",
    name: "Golden spiral",
    short: "Dots that bloom into spirals and drift back.",
    description: "Hundreds of points arranged like a sunflower. Their spirals appear, twist and dissolve.",
    intro: "Just watch the spirals for a while. Touch them if you like.",
    hint: "Drag to bend · Hold to pause · Double-tap to change the dots",
    durations: [60, 180, 300],
    defaultDuration: 180,
    completionTag: "general",
    audio: { preset: "flow" },
  },
  {
    id: "morph-orb",
    pillar: "flow",
    engine: "flow",
    scene: "morphOrb",
    name: "Morph",
    short: "A soft, glowing shape to stretch and squish.",
    description: "A jelly of light that keeps changing shape. Pull it, poke it, let it settle.",
    intro: "This one likes to be touched. Stretch it, poke it, then let it settle.",
    hint: "Drag to stretch · Tap to wobble",
    durations: [60, 180, 300],
    defaultDuration: 180,
    completionTag: "general",
    audio: { preset: "flow" },
  },
];

export const EXPERIENCES: Experience[] = [...breathing, ...flow];

export function getExperience(id: string): Experience | undefined {
  return EXPERIENCES.find((e) => e.id === id);
}

export function listByPillar(pillar: PillarId): Experience[] {
  return EXPERIENCES.filter((e) => e.pillar === pillar && !e.hidden);
}
