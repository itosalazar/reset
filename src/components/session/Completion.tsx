"use client";

import { motion } from "motion/react";
import Link from "next/link";
import { useEffect, useId, useState } from "react";
import { Companion } from "@/components/companion/Companion";
import { PillButton, glassStyle } from "@/components/ui/Button";
import { IconHeart } from "@/components/ui/icons";
import { Screen, Stage } from "@/components/ui/Layout";
import { COMPLETION_LINES, EARLY_EXIT_LINES, pick } from "@/content/messages";
import type { Experience } from "@/content/types";
import { audio } from "@/lib/audio";
import { PALETTES, type PaletteId } from "@/lib/pillars";
import { useResetStore } from "@/lib/store";

const ease = [0.4, 0, 0.2, 1] as const;

/** Session completion (brief §10): the RESET ring draws closed, the companion celebrates. */
export function Completion({ exp, onDone, onAgain }: { exp: Experience; onDone: () => void; onAgain: () => void }) {
  const purpose = useResetStore((s) => s.purpose);
  const saved = useResetStore((s) => s.savedMessages);
  const toggleSaved = useResetStore((s) => s.toggleSavedMessage);
  const [message] = useState(() => pick(COMPLETION_LINES[exp.completionTag]));
  const isFlow = exp.engine === "flow";
  const isSaved = saved.includes(message);

  useEffect(() => {
    const preset = exp.audio.preset;
    audio.startBed(preset, 1.5);
    audio.setSwell(0.85, 1.2);
    const t1 = window.setTimeout(() => audio.bell(preset, 0, { gain: 0.1, release: 3 }), 900);
    const t2 = window.setTimeout(() => audio.stopBed(6), 4500);
    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
      audio.stopBed(2);
    };
  }, [exp.audio.preset]);

  return (
    <Screen className="items-center text-center">
      <Stage palette={exp.pillar} />

      <div className="relative mt-4 grid size-72 place-items-center">
        <RingDraw palette={exp.pillar} />
        <Companion state="celebrating" palette={exp.pillar} pose={exp.pillar === "moment" ? "goodbye" : exp.pillar} size={160} priority />
      </div>

      <motion.p
        className="mt-4 text-[26px] leading-tight font-semibold tracking-[-0.02em] text-balance"
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.9, duration: 0.8, ease }}
      >
        {isFlow ? "Welcome back." : "Good job giving yourself this moment."}
      </motion.p>

      {purpose && (
        <motion.div
          className="mt-6"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.5, duration: 0.8 }}
        >
          <p className="label">Remember why you started</p>
          <p className="mt-2 text-[17px] leading-relaxed text-text/90 italic text-balance">“{purpose}”</p>
        </motion.div>
      )}

      <motion.div
        className="mt-6 flex max-w-sm flex-col items-center"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 2.1, duration: 0.8 }}
      >
        <p className="text-[15.5px] leading-relaxed text-text/80">{message}</p>
        <motion.button
          type="button"
          onClick={() => toggleSaved(message)}
          aria-pressed={isSaved}
          whileTap={{ scale: 0.95 }}
          className="mt-4 inline-flex h-11 items-center gap-2 rounded-full px-5 text-[13.5px] font-semibold backdrop-blur-xl"
          style={glassStyle(isSaved ? "space" : "neutral")}
        >
          <motion.span
            key={String(isSaved)}
            initial={{ scale: 0.4 }}
            animate={{ scale: [0.4, 1.3, 1] }}
            transition={{ duration: 0.45 }}
            className="grid place-items-center"
          >
            <IconHeart filled={isSaved} width={18} height={18} />
          </motion.span>
          {isSaved ? "Saved to My Space" : "Save this message"}
        </motion.button>
      </motion.div>

      <motion.p
        className="mt-5 text-[15px] text-text"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 2.6, duration: 0.8 }}
      >
        Keep going. One moment at a time.
      </motion.p>

      <motion.div
        className="mt-auto flex w-full flex-col gap-2 pt-8"
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 2.8, duration: 0.6, ease }}
      >
        <PillButton size="lg" tone={exp.pillar} className="w-full" onClick={onDone}>
          Done
        </PillButton>
        <div className="grid grid-cols-2 gap-2">
          <PillButton tone="neutral" onClick={onAgain}>
            Another round
          </PillButton>
          <PillButton tone="neutral" href={isFlow ? "/moment" : "/flow"}>
            {isFlow ? "Breathe" : "Try Flow"}
          </PillButton>
        </div>
      </motion.div>
    </Screen>
  );
}

/** The thin two-tone RESET ring drawing itself closed (video pin5). */
function RingDraw({ palette }: { palette: PaletteId }) {
  const p = PALETTES[palette];
  const id = useId().replace(/:/g, "");
  return (
    <svg viewBox="0 0 100 100" className="absolute inset-0 -rotate-90 overflow-visible" aria-hidden>
      <defs>
        <linearGradient id={`${id}-g`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={p.rim} />
          <stop offset="0.6" stopColor="#ff4d8d" />
          <stop offset="1" stopColor={p.light} />
        </linearGradient>
      </defs>
      <circle cx="50" cy="50" r="47" fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth="0.6" />
      <motion.circle
        cx="50"
        cy="50"
        r="47"
        fill="none"
        stroke={`url(#${id}-g)`}
        strokeWidth="0.9"
        strokeLinecap="round"
        style={{ filter: `drop-shadow(0 0 3px ${p.rim})` }}
        initial={{ pathLength: 0 }}
        animate={{ pathLength: 1 }}
        transition={{ duration: 1.8, ease }}
      />
    </svg>
  );
}

export function EarlyExit({ pillar, onBack }: { pillar: PaletteId; onBack: () => void }) {
  const [line] = useState(() => pick(EARLY_EXIT_LINES));
  return (
    <Screen className="items-center justify-center text-center">
      <Stage palette={pillar} strength={0.6} />
      <Companion state="encouraging" palette={pillar} size={120} />
      <motion.p
        className="mt-6 text-[26px] font-semibold tracking-[-0.02em]"
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.7 }}
      >
        {line}
      </motion.p>
      <button type="button" onClick={onBack} className="label mt-8 py-3 hover:text-text">
        Back
      </button>
      <Link href="/" className="sr-only">
        Home
      </Link>
    </Screen>
  );
}
