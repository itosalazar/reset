"use client";

import Link from "next/link";
import { motion } from "motion/react";
import type { ReactNode } from "react";
import { audio } from "@/lib/audio";
import type { PillarId } from "@/lib/pillars";
import { IconOrb, glassStyle } from "./Button";
import { IconArrowRight } from "./icons";

/** A pillar exercise as a frosted glass row, styled like the Begin button. */
export function ExperienceRow({
  href,
  tone,
  title,
  subtitle,
  meta,
  leading,
  index = 0,
}: {
  href: string;
  tone: PillarId;
  title: string;
  subtitle: string;
  meta: string;
  leading?: ReactNode;
  index?: number;
}) {
  return (
    <motion.li initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: index * 0.07, duration: 0.5 }}>
      <Link
        href={href}
        onClick={() => audio.unlock()}
        className="flex items-center gap-4 rounded-[28px] p-3 pl-5 backdrop-blur-xl transition-transform duration-200 active:scale-[0.98]"
        style={glassStyle(tone, 0.85)}
      >
        {leading}
        <div className="min-w-0 flex-1 py-1">
          <p className="text-[17px] leading-tight font-bold tracking-[-0.01em]">{title}</p>
          <p className="mt-0.5 text-[13px] leading-snug font-medium text-text/80">{subtitle}</p>
          <p className="label mt-2 text-text/70">{meta}</p>
        </div>
        <IconOrb tone={tone} size={44}>
          <IconArrowRight />
        </IconOrb>
      </Link>
    </motion.li>
  );
}
