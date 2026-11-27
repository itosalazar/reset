import type { SceneId } from "@/content/types";
import type { FlowScene } from "../types";
import { createGoldenSpiral } from "./goldenSpiral";
import { createMorphOrb } from "./morphOrb";

/** Scene registry — add a new FLOW experience by adding a scene here and a content entry. */
export interface SceneOptions {
  /** small, non-interactive thumbnail */
  preview?: boolean;
}

const SCENES: Record<SceneId, (o: SceneOptions) => FlowScene> = {
  goldenSpiral: (o) => createGoldenSpiral(o.preview ? { count: 90, dotScale: 0.36 } : {}),
  morphOrb: () => createMorphOrb(),
};

export function createScene(id: SceneId, opts: SceneOptions = {}): FlowScene {
  return SCENES[id](opts);
}
