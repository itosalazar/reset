import type { PillarId } from "@/lib/pillars";
import type { SoundPreset } from "@/lib/audio";

/**
 * Data-driven content (brief §07). New exercises and FLOW experiences are added
 * here as data, not as new screens.
 */

export type PhaseType = "inhale" | "sip" | "hold" | "exhale" | "rest";

export interface BreathPhase {
  type: PhaseType;
  seconds: number;
  /** breath level (0 = empty, 1 = full) reached at the end of the phase */
  to: number;
}

export type CompletionTag = "urge" | "calm" | "general";
export type SceneId = "goldenSpiral" | "morphOrb";

interface ExperienceBase {
  id: string;
  pillar: PillarId;
  name: string;
  short: string;
  description: string;
  /** what the companion says before starting */
  intro: string;
  durations: number[]; // seconds
  defaultDuration: number;
  completionTag: CompletionTag;
  audio: { preset: SoundPreset };
  /** variants reachable only via another exercise (e.g. a no-hold version) */
  hidden?: boolean;
}

export interface BreathingExercise extends ExperienceBase {
  engine: "breathing";
  pattern: string;
  phases: BreathPhase[];
  noHoldVariant?: string;
  safety?: string;
}

export interface FlowExperience extends ExperienceBase {
  engine: "flow";
  scene: SceneId;
  hint: string;
}

export type Experience = BreathingExercise | FlowExperience;
