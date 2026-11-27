"use client";

import Link from "next/link";
import { motion } from "motion/react";
import type { ReactNode } from "react";
import { cn } from "@/lib/device";
import { PALETTES, hexA, shade, type PaletteId } from "@/lib/pillars";

/**
 * Aura card (ref_ui3/4/5/7): a blurred colour field with a darker core.
 * Used for the four pillar tiles and for exercise rows.
 */

/** Same hue throughout: a deeper centre glowing out to bright edges (no black core). */
export function auraBackground(palette: PaletteId, focus = "50% 58%"): string {
  const p = PALETTES[palette];
  return `radial-gradient(85% 95% at ${focus}, ${shade(p.edge, 0.62)} 0%, ${shade(p.edge, 0.42)} 40%, ${hexA(p.edge, 0.95)} 92%, ${p.edge2} 135%)`;
}

interface AuraCardProps {
  palette: PaletteId;
  href?: string;
  onClick?: () => void;
  children: ReactNode;
  className?: string;
  focus?: string;
  ariaLabel?: string;
}

const MotionLink = motion.create(Link);

export function AuraCard({ palette, href, onClick, children, className, focus, ariaLabel }: AuraCardProps) {
  const p = PALETTES[palette];
  const style = {
    background: auraBackground(palette, focus),
    boxShadow: `inset 0 0 0 1px rgba(255,255,255,0.07), inset 0 -30px 60px -30px ${hexA(p.edge2, 0.35)}, 0 18px 50px -24px ${hexA(p.edge, 0.55)}`,
  };
  const classes = cn("relative block overflow-hidden rounded-tile", className);
  if (href) {
    return (
      <MotionLink href={href} onClick={onClick} className={classes} style={style} whileTap={{ scale: 0.97 }} aria-label={ariaLabel}>
        {children}
      </MotionLink>
    );
  }
  return (
    <motion.div className={classes} style={style} whileTap={onClick ? { scale: 0.97 } : undefined} onClick={onClick}>
      {children}
    </motion.div>
  );
}
