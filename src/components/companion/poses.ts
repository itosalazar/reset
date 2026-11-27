import type { PaletteId } from "@/lib/pillars";
import { HEAD } from "./Face";

/**
 * Body-only pose renders (Higgsfield, references/poses). Each one has a blank head; the live
 * face, collar and forehead mark are drawn on top, moved and scaled from the base render's
 * head (HEAD) onto the head measured in that pose. All numbers are in the 800 × 1000 viewBox.
 */
export type PoseId = "hello" | "moment" | "reset" | "flow" | "space" | "goodbye";

export interface Head {
  cx: number;
  cy: number;
  r: number;
}

export const POSE_HEAD: Record<PoseId, Head> = {
  hello: { cx: 392, cy: 344, r: 319 }, // waving
  moment: { cx: 316, cy: 358, r: 282 }, // hand on the triangle, head left of centre
  reset: { cx: 394, cy: 246, r: 224 }, // sitting on the square, so smaller and higher
  flow: { cx: 422, cy: 334, r: 311 }, // sphere floating above one palm
  space: { cx: 388, cy: 334, r: 313 }, // hugging the heart
  goodbye: { cx: 388, cy: 339, r: 315 }, // hands together
};

/** The base renders use the colour of the screen; the poses have theirs baked in. */
export function renderPath(palette: PaletteId, pose?: PoseId): string {
  if (pose) return `/companion/pose-${pose}`;
  return `/companion/${palette === "home" ? "moment" : palette}`;
}

export function headFor(pose?: PoseId): Head {
  return pose ? POSE_HEAD[pose] : HEAD;
}

/** SVG transform that carries the face layer from the base head onto a pose's head. */
export function headTransform(pose?: PoseId): string | undefined {
  if (!pose) return undefined;
  const h = POSE_HEAD[pose];
  const s = h.r / HEAD.r;
  return `translate(${(h.cx - HEAD.cx * s).toFixed(2)} ${(h.cy - HEAD.cy * s).toFixed(2)}) scale(${s.toFixed(4)})`;
}
