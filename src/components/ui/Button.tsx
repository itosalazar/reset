"use client";

import Link from "next/link";
import type { CSSProperties, ReactNode } from "react";
import { cn } from "@/lib/device";
import { PALETTES, hexA, type PaletteId } from "@/lib/pillars";

/**
 * Glass-gradient buttons. Every button is frosted glass; a `tone` tints it with a pillar
 * colour. Icons sit in a glossy orb styled like the pillar shapes (ref_ui11/13).
 */

export type Tone = PaletteId | "accent" | "neutral";

const ACCENT = { light: "#e2f8ff", main: "#8fe3ff", rim: "#3f8fe8", edge: "#3fb0ff", edge2: "#a8eaff" };

function toneColors(tone: Tone) {
  if (tone === "neutral") return null;
  if (tone === "accent") return ACCENT;
  return PALETTES[tone];
}

/**
 * Frosted glass (ref_ui15): a soft sheen that runs across the pill, a bright inner rim,
 * an inner glow along the bottom edge and a coloured halo underneath.
 */
export function glassStyle(tone: Tone, strength = 1): CSSProperties {
  const c = toneColors(tone);
  if (!c) {
    return {
      background:
        "linear-gradient(100deg, rgba(255,255,255,0.20) 0%, rgba(255,255,255,0.08) 45%, rgba(255,255,255,0.12) 100%)",
      boxShadow:
        "inset 0 1.5px 0 rgba(255,255,255,0.38), inset 0 0 0 1px rgba(255,255,255,0.14), inset 0 -10px 20px -12px rgba(255,255,255,0.25), 0 10px 28px -14px rgba(0,0,0,0.8)",
    };
  }
  return {
    background: `linear-gradient(100deg, ${hexA(c.light, 0.62 * strength)} 0%, ${hexA(c.edge2, 0.5 * strength)} 30%, ${hexA(c.edge, 0.5 * strength)} 70%, ${hexA(c.rim, 0.55 * strength)} 100%)`,
    boxShadow: `inset 0 1.5px 0 rgba(255,255,255,0.55), inset 0 0 0 1px ${hexA(c.light, 0.4)}, inset 0 -12px 22px -10px ${hexA(c.light, 0.45)}, 0 14px 34px -14px ${hexA(c.edge, 0.8)}`,
  };
}

/** Translucent glossy knob that holds a button icon (the round thumb in ref_ui15). */
export function IconOrb({ tone = "neutral", size = 36, children }: { tone?: Tone; size?: number; children: ReactNode }) {
  const c = toneColors(tone);
  const background = c
    ? `radial-gradient(circle at 38% 30%, rgba(255,255,255,0.95) 0%, ${hexA(c.light, 0.9)} 30%, ${hexA(c.main, 0.75)} 70%, ${hexA(c.rim, 0.85)} 100%)`
    : "radial-gradient(circle at 38% 30%, rgba(255,255,255,0.95) 0%, rgba(232,236,245,0.85) 35%, rgba(170,178,196,0.75) 80%, rgba(120,128,148,0.85) 100%)";
  return (
    <span
      className="relative grid shrink-0 place-items-center rounded-full text-ink backdrop-blur-md"
      style={{
        width: size,
        height: size,
        background,
        boxShadow: `inset 0 0 0 1.5px rgba(255,255,255,0.55), inset 0 -4px 8px rgba(0,0,0,0.12), inset 0 3px 4px rgba(255,255,255,0.65), 0 6px 16px -6px ${c ? hexA(c.main, 0.85) : "rgba(0,0,0,0.6)"}`,
      }}
    >
      {children}
    </span>
  );
}

interface PillProps {
  children: ReactNode;
  href?: string;
  onClick?: () => void;
  tone?: Tone;
  size?: "md" | "lg";
  icon?: ReactNode;
  className?: string;
  disabled?: boolean;
  type?: "button" | "submit";
  ariaLabel?: string;
}

export function PillButton({
  children,
  href,
  onClick,
  tone = "neutral",
  size = "md",
  icon,
  className,
  disabled,
  type = "button",
  ariaLabel,
}: PillProps) {
  const sizing = size === "lg" ? "h-16 text-[16px]" : "h-12 text-[14px]";
  // the label is always centred on the button; with an icon orb, equal padding on both sides
  // keeps it centred while the orb sits at the right edge
  const padding = icon ? (size === "lg" ? "px-16" : "px-12") : "px-6";
  const classes = cn(
    "relative inline-flex select-none items-center justify-center overflow-hidden rounded-full text-center font-semibold tracking-[-0.005em] text-text backdrop-blur-xl transition duration-200 ease-calm active:scale-[0.98] disabled:opacity-40",
    sizing,
    padding,
    className,
  );
  const style = glassStyle(tone);
  const content = (
    <>
      <span className="relative">{children}</span>
      {icon && (
        <span className={cn("absolute top-1/2 -translate-y-1/2", size === "lg" ? "right-2" : "right-1.5")}>
          <IconOrb tone={tone} size={size === "lg" ? 48 : 36}>
            {icon}
          </IconOrb>
        </span>
      )}
    </>
  );
  if (href && !disabled) {
    return (
      <Link href={href} onClick={onClick} className={classes} style={style} aria-label={ariaLabel}>
        {content}
      </Link>
    );
  }
  return (
    <button type={type} onClick={onClick} disabled={disabled} className={classes} style={style} aria-label={ariaLabel}>
      {content}
    </button>
  );
}

interface IconButtonProps {
  label: string;
  children: ReactNode;
  onClick?: () => void;
  href?: string;
  className?: string;
  tone?: Tone;
}

export function IconButton({ label, children, onClick, href, className, tone = "neutral" }: IconButtonProps) {
  const classes = cn(
    "grid size-11 place-items-center rounded-full text-text backdrop-blur-xl transition duration-200 active:scale-95",
    className,
  );
  const style = glassStyle(tone);
  if (href) {
    return (
      <Link href={href} aria-label={label} className={classes} style={style} onClick={onClick}>
        {children}
      </Link>
    );
  }
  return (
    <button type="button" aria-label={label} title={label} onClick={onClick} className={classes} style={style}>
      {children}
    </button>
  );
}
