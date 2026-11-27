"use client";

import type { CSSProperties } from "react";
import type { PaletteId, ShapeId } from "@/lib/pillars";

/**
 * Soft 3D gummy pillar shape (ref_ui16), rendered with Higgsfield and stored in /public/shapes.
 * Moment ▲ · Reset ■ · Flow ● · My Space ♥
 */
interface Props {
  shape: ShapeId;
  /** kept for API compatibility; colour comes from the render */
  palette?: PaletteId;
  size?: number;
  /** soft coloured glow under the shape */
  glow?: boolean;
  /** legacy option, ignored */
  layers?: boolean;
  className?: string;
  style?: CSSProperties;
}

const GLOW: Record<ShapeId, string> = {
  triangle: "rgba(63, 160, 255, 0.55)",
  square: "rgba(255, 154, 60, 0.55)",
  circle: "rgba(200, 90, 230, 0.55)",
  heart: "rgba(47, 210, 122, 0.55)",
};

export function PillarShape({ shape, size = 56, glow = true, className, style }: Props) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={`/shapes/${shape}.png`}
      alt=""
      aria-hidden
      width={size}
      height={size}
      draggable={false}
      decoding="async"
      className={className}
      style={{
        width: size,
        height: size,
        objectFit: "contain",
        filter: glow ? `drop-shadow(0 ${size * 0.08}px ${size * 0.22}px ${GLOW[shape]})` : undefined,
        ...style,
      }}
    />
  );
}
