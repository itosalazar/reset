/** Colour systems for the companion and each pillar's aura (brief §06, §09). */

export type PaletteId = "home" | "moment" | "reset" | "flow" | "space";
export type PillarId = Exclude<PaletteId, "home">;

export interface Palette {
  /** companion: hot core → light → main → rim */
  light: string;
  main: string;
  rim: string;
  /** aura: edge colours and the dark core */
  edge: string;
  edge2: string;
  core: string;
}

export const PALETTES: Record<PaletteId, Palette> = {
  home: { light: "#e2f6ff", main: "#8fd3ff", rim: "#457bf1", edge: "#2f58b8", edge2: "#3fd0ff", core: "#05060c" },
  moment: { light: "#c9f6ff", main: "#3fd0ff", rim: "#457bf1", edge: "#457bf1", edge2: "#3fd0ff", core: "#04060e" },
  reset: { light: "#ffeccc", main: "#ffb45c", rim: "#ff7a2c", edge: "#ff9a3c", edge2: "#ffc86b", core: "#160902" },
  flow: { light: "#f1dcff", main: "#a98bff", rim: "#dc308f", edge: "#dc308f", edge2: "#d0a8c9", core: "#0e0410" },
  space: { light: "#e6ffd6", main: "#86ff8f", rim: "#2fd27a", edge: "#2fd27a", edge2: "#9cff7a", core: "#03100a" },
};

/** Each pillar has its own shape (Moment ▲, Reset ■, Flow ●, My Space ♥). */
export type ShapeId = "triangle" | "square" | "circle" | "heart";

export const PILLAR_SHAPE: Record<PillarId, ShapeId> = {
  moment: "triangle",
  reset: "square",
  flow: "circle",
  space: "heart",
};

export const SHAPE_ORDER: { shape: ShapeId; pillar: PillarId }[] = [
  { shape: "triangle", pillar: "moment" },
  { shape: "square", pillar: "reset" },
  { shape: "circle", pillar: "flow" },
  { shape: "heart", pillar: "space" },
];

/** Soft-cornered shape outlines in a 100×100 box. */
export const SHAPE_PATHS: Record<ShapeId, string> = {
  triangle:
    "M50 13 C54.5 13 57 15.5 59 19 L89 72 C92.5 78.5 88.5 85 81 85 L19 85 C11.5 85 7.5 78.5 11 72 L41 19 C43 15.5 45.5 13 50 13 Z",
  square:
    "M31 13 H69 C79.5 13 87 20.5 87 31 V69 C87 79.5 79.5 87 69 87 H31 C20.5 87 13 79.5 13 69 V31 C13 20.5 20.5 13 31 13 Z",
  circle: "M50 12 A38 38 0 1 1 49.99 12 Z",
  heart:
    "M50 86 C46 83 12 62 12 36 C12 22 22 14 33 14 C41 14 47 19 50 25 C53 19 59 14 67 14 C78 14 88 22 88 36 C88 62 54 83 50 86 Z",
};

/** Mix a hex colour toward black (amount 0..1). */
export function shade(hex: string, amount: number): string {
  const n = parseInt(hex.replace("#", ""), 16);
  const f = 1 - amount;
  const r = Math.round(((n >> 16) & 255) * f);
  const g = Math.round(((n >> 8) & 255) * f);
  const b = Math.round((n & 255) * f);
  return `rgb(${r}, ${g}, ${b})`;
}

export interface Pillar {
  id: PillarId;
  index: string;
  name: string;
  verb: string;
  href: string;
  blurb: string;
}

export const PILLARS: Pillar[] = [
  { id: "moment", index: "01", name: "Moment", verb: "Interrupt", href: "/moment", blurb: "Breathe through an urge" },
  { id: "reset", index: "02", name: "Reset", verb: "Reconnect", href: "/reset", blurb: "Come back to yourself" },
  { id: "flow", index: "03", name: "Flow", verb: "Redirect", href: "/flow", blurb: "Somewhere else to go" },
  { id: "space", index: "04", name: "My Space", verb: "Personalize", href: "/space", blurb: "Your purpose and toolkit" },
];

/** "#rrggbb" + alpha → "rgba(...)" */
export function hexA(hex: string, alpha: number): string {
  const h = hex.replace("#", "");
  const n = parseInt(h.length === 3 ? h.replace(/(.)/g, "$1$1") : h, 16);
  return `rgba(${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255}, ${alpha})`;
}
