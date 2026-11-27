import { useId } from "react";

/**
 * RESET mark (logo_ref.jpg): an open circular reset arrow on a blue gradient tile, with the
 * companion's glowing face in the centre. Geometry is exported so the forehead mark and the
 * generated PNG icons draw the exact same arrow.
 */

export const RING = { cx: 50, cy: 52, r: 30 };
const START_DEG = 8; // right side, a little below centre
const END_DEG = 292; // top-right — leaves a gap like the reference

const rad = (d: number) => (d * Math.PI) / 180;
const pt = (deg: number) => [RING.cx + RING.r * Math.cos(rad(deg)), RING.cy + RING.r * Math.sin(rad(deg))];

const [sx, sy] = pt(START_DEG);
const [ex, ey] = pt(END_DEG);

/** Clockwise arc from the right side, round the bottom and left, up to the top-right. */
export const RING_PATH = `M${sx.toFixed(2)} ${sy.toFixed(2)} A${RING.r} ${RING.r} 0 1 1 ${ex.toFixed(2)} ${ey.toFixed(2)}`;

/** Arrowhead at the end of the arc, pointing clockwise. */
export const RING_ARROW = (() => {
  const dx = -Math.sin(rad(END_DEG));
  const dy = Math.cos(rad(END_DEG));
  const nx = -dy;
  const ny = dx;
  const len = 12;
  const half = 9.5;
  const tip = [ex + dx * len, ey + dy * len];
  const a = [ex + nx * half - dx * 1.5, ey + ny * half - dy * 1.5];
  const b = [ex - nx * half - dx * 1.5, ey - ny * half - dy * 1.5];
  return [tip, a, b].map((p) => p.map((v) => v.toFixed(2)).join(",")).join(" ");
})();

/** The companion's head in the middle of the ring. */
export const FACE = { cx: 50, cy: 53, r: 17 };

export const TILE_GRADIENT = ["#8fe3ff", "#3fb0ff", "#2b62d9"];

interface Props {
  size?: number;
  /** "tile" = full app-icon tile (default) · "ring" = just the reset arrow + face, no tile */
  variant?: "tile" | "ring";
  className?: string;
  title?: string;
}

export function LogoMark({ size = 40, variant = "tile", className, title }: Props) {
  const id = useId().replace(/:/g, "");
  return (
    <svg
      viewBox="0 0 100 100"
      width={size}
      height={size}
      className={className}
      role={title ? "img" : undefined}
      aria-label={title}
      aria-hidden={title ? undefined : true}
      overflow="visible"
    >
      <defs>
        <linearGradient id={`${id}-tile`} x1="0" y1="0" x2="1" y2="1">
          {TILE_GRADIENT.map((c, i) => (
            <stop key={c} offset={i / (TILE_GRADIENT.length - 1)} stopColor={c} />
          ))}
        </linearGradient>
        <linearGradient id={`${id}-shine`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ffffff" stopOpacity="0.35" />
          <stop offset="1" stopColor="#ffffff" stopOpacity="0" />
        </linearGradient>
        <radialGradient id={`${id}-face`} cx="0.42" cy="0.36" r="0.7">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset="0.45" stopColor="#d8f6ff" />
          <stop offset="1" stopColor="#7fd3ff" />
        </radialGradient>
        <filter id={`${id}-glow`} x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="3" />
        </filter>
      </defs>

      {variant === "tile" && (
        <g>
          <rect x="0" y="0" width="100" height="100" rx="24" fill={`url(#${id}-tile)`} />
          <rect x="0" y="0" width="100" height="48" rx="24" fill={`url(#${id}-shine)`} />
          <rect x="0.75" y="0.75" width="98.5" height="98.5" rx="23.5" fill="none" stroke="#ffffff" strokeOpacity="0.3" strokeWidth="1.5" />
        </g>
      )}

      {/* reset arrow */}
      <path d={RING_PATH} fill="none" stroke="#ffffff" strokeWidth={8} strokeLinecap="round" />
      <polygon points={RING_ARROW} fill="#ffffff" stroke="#ffffff" strokeWidth={1.5} strokeLinejoin="round" />

      {/* companion face */}
      <circle cx={FACE.cx} cy={FACE.cy} r={FACE.r + 3} fill="#bfefff" opacity={0.55} filter={`url(#${id}-glow)`} />
      <circle cx={FACE.cx} cy={FACE.cy} r={FACE.r} fill={`url(#${id}-face)`} />
      <ellipse cx={FACE.cx - 5.6} cy={FACE.cy + 1.5} rx={1.9} ry={2.3} fill="#0b1426" />
      <ellipse cx={FACE.cx + 5.6} cy={FACE.cy + 1.5} rx={1.9} ry={2.3} fill="#0b1426" />
      <path
        d={`M${FACE.cx - 4.2} ${FACE.cy + 6.2} Q${FACE.cx} ${FACE.cy + 9.6} ${FACE.cx + 4.2} ${FACE.cy + 6.2}`}
        fill="none"
        stroke="#0b1426"
        strokeWidth={1.6}
        strokeLinecap="round"
      />
    </svg>
  );
}
