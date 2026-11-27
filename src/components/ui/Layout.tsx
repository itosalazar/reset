"use client";

import { AnimatePresence, motion } from "motion/react";
import { useId, useState, type ReactNode } from "react";
import { cn } from "@/lib/device";
import { PALETTES, PILLAR_SHAPE, hexA, type PaletteId, type PillarId } from "@/lib/pillars";
import { PillarShape } from "@/components/brand/PillarShape";
import { IconArrowLeft } from "./icons";
import { IconButton } from "./Button";

/** The "Stage glow" gradients for a palette (also laid over the Flow canvas). */
export function stageGlow(palette: PaletteId): string {
  const p = PALETTES[palette];
  return [
    // top: 520 × 420 ellipse centred near the top of a 390 × 844 screen
    `radial-gradient(70% 28% at 50% 16%, ${hexA(p.main, 0.3)}, ${hexA(p.main, 0.11)} 60%, transparent 100%)`,
    // bottom: 700 × 460 ellipse rising from below the bottom edge
    `radial-gradient(95% 32% at 50% 103%, ${hexA(p.edge, 0.45)}, ${hexA(p.edge, 0.15)} 60%, transparent 100%)`,
    `radial-gradient(40% 30% at 100% 60%, ${hexA(p.edge2, 0.06)}, transparent 70%)`,
  ].join(",");
}

/**
 * Fixed background light for a pillar — colour lives in glows, not in panels.
 * "Stage glow" from the Figma mocks: a wide light at the top and another rising from the
 * bottom edge, so no screen sits on flat black.
 */
export function Stage({ palette = "home", strength = 1 }: { palette?: PaletteId; strength?: number }) {
  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 -z-10 overflow-hidden bg-ink">
      <motion.div
        key={palette}
        className="absolute inset-0"
        initial={{ opacity: 0 }}
        animate={{ opacity: strength }}
        transition={{ duration: 1.4, ease: [0.4, 0, 0.2, 1] }}
        style={{ background: stageGlow(palette) }}
      />
    </div>
  );
}

/** Page container: safe areas, gutter, soft entrance. */
export function Screen({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <motion.main
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, ease: [0.4, 0, 0.2, 1] }}
      className={cn(
        "flex min-h-dvh flex-col px-5 pt-[max(env(safe-area-inset-top),16px)] pb-[max(env(safe-area-inset-bottom),24px)]",
        className,
      )}
    >
      {children}
    </motion.main>
  );
}

export function TopBar({
  back,
  title,
  right,
  pillar,
}: {
  back?: string;
  title?: string;
  right?: ReactNode;
  pillar?: PillarId;
}) {
  return (
    <header className="flex h-14 items-center justify-between gap-3">
      <div className="w-11">
        {back && (
          <IconButton label="Back" href={back}>
            <IconArrowLeft />
          </IconButton>
        )}
      </div>
      {title && (
        <h1 className="label flex items-center gap-2 text-text">
          {pillar && <PillarShape shape={PILLAR_SHAPE[pillar]} palette={pillar} size={18} layers={false} glow={false} />}
          {title}
        </h1>
      )}
      <div className="flex w-11 justify-end">{right}</div>
    </header>
  );
}

/** Big pillar header: the gummy shape and the pillar name, centred. */
export function PillarHeader({ pillar, title, kicker }: { pillar: PillarId; title: string; kicker?: string }) {
  return (
    <div className="flex flex-col items-center text-center">
      <PillarShape shape={PILLAR_SHAPE[pillar]} size={64} />
      <h1 className="mt-2 text-[30px] leading-none font-extrabold tracking-[0.08em] uppercase">{title}</h1>
      {kicker && <p className="label mt-2">{kicker}</p>}
    </div>
  );
}

/** Collapsible glass section. */
export function Accordion({
  title,
  children,
  defaultOpen = false,
  className,
  right,
  centered = false,
}: {
  title: ReactNode;
  children: ReactNode;
  defaultOpen?: boolean;
  className?: string;
  right?: ReactNode;
  /** centre the title (a spacer balances the chevron) */
  centered?: boolean;
}) {
  const [open, setOpen] = useState(defaultOpen);
  const id = useId();
  return (
    <section className={cn("overflow-hidden rounded-card border border-white/10 bg-white/[0.035] backdrop-blur-xl", className)}>
      <button
        type="button"
        aria-expanded={open}
        aria-controls={id}
        onClick={() => setOpen((v) => !v)}
        className="flex w-full items-center justify-between gap-3 px-5 py-4 text-left"
      >
        {centered && <span aria-hidden className="w-[18px] shrink-0" />}
        <span className={cn("label text-text/85", centered && "flex-1 text-center")}>{title}</span>
        <span className="flex items-center gap-3">
          {right}
          <motion.svg
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            animate={{ rotate: open ? 180 : 0 }}
            transition={{ duration: 0.3 }}
            aria-hidden
          >
            <path d="M6 9l6 6 6-6" />
          </motion.svg>
        </span>
      </button>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            id={id}
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.35, ease: [0.4, 0, 0.2, 1] }}
          >
            <div className="px-5 pb-5">{children}</div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}

export function GlassPanel({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <section className={cn("rounded-card border border-white/10 bg-white/[0.035] p-5 backdrop-blur-xl", className)}>
      {children}
    </section>
  );
}
