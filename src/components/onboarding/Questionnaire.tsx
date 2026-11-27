"use client";

import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import { Companion } from "@/components/companion/Companion";
import { PillButton, glassStyle } from "@/components/ui/Button";
import { IconArrowRight } from "@/components/ui/icons";
import { audio } from "@/lib/audio";
import { cn } from "@/lib/device";
import type { Answers } from "@/lib/store";
import { useResetStore } from "@/lib/store";

/**
 * Quick check-in: four tap-only questions, all skippable. Answers stay on the device and
 * gently shape suggestions (e.g. which pillar to point to on Home).
 */

type Key = "reasons" | "hardest" | "helps" | "sound";

interface Question {
  key: Key;
  title: string;
  hint: string;
  multi: boolean;
  options: { value: string; label: string }[];
}

export const QUESTIONS: Question[] = [
  {
    key: "reasons",
    title: "What brings you here?",
    hint: "Choose any that fit.",
    multi: true,
    options: [
      { value: "urges", label: "Urges or habits" },
      { value: "stress", label: "Stress or anxiety" },
      { value: "thoughts", label: "Racing thoughts" },
      { value: "focus", label: "Focus" },
      { value: "rest", label: "Rest and sleep" },
      { value: "other", label: "Something else" },
    ],
  },
  {
    key: "hardest",
    title: "When are moments hardest?",
    hint: "So I can be there at the right time.",
    multi: false,
    options: [
      { value: "morning", label: "Mornings" },
      { value: "afternoon", label: "Afternoons" },
      { value: "evening", label: "Evenings" },
      { value: "night", label: "Late at night" },
      { value: "varies", label: "It varies" },
    ],
  },
  {
    key: "helps",
    title: "What usually helps you?",
    hint: "Choose any that fit.",
    multi: true,
    options: [
      { value: "breathing", label: "Breathing" },
      { value: "visual", label: "Something to watch or touch" },
      { value: "reflection", label: "Quiet reflection" },
      { value: "unsure", label: "Not sure yet" },
    ],
  },
  {
    key: "sound",
    title: "Should I use sound?",
    hint: "Soft tones that follow your breath. You can change this any time.",
    multi: false,
    options: [
      { value: "on", label: "Yes, softly" },
      { value: "off", label: "Keep it silent" },
    ],
  },
];

export function Questionnaire({ onDone }: { onDone: (answers: Answers) => void }) {
  const setPref = useResetStore((s) => s.setPref);
  const previous = useResetStore((s) => s.answers);
  const sound = useResetStore((s) => s.prefs.sound);
  const [step, setStep] = useState(0);
  const [values, setValues] = useState<Record<Key, string[]>>({
    reasons: previous?.reasons ?? [],
    hardest: previous?.hardest ? [previous.hardest] : [],
    helps: previous?.helps ?? [],
    sound: [sound ? "on" : "off"],
  });

  const q = QUESTIONS[step];
  const selected = values[q.key];

  const toggle = (value: string) => {
    audio.unlock();
    setValues((v) => {
      const cur = v[q.key];
      const next = q.multi ? (cur.includes(value) ? cur.filter((x) => x !== value) : [...cur, value]) : [value];
      return { ...v, [q.key]: next };
    });
  };

  const finish = (skipped = false) => {
    setPref("sound", values.sound[0] !== "off");
    onDone({
      reasons: values.reasons,
      hardest: values.hardest[0] ?? null,
      helps: values.helps,
      skipped,
      completedAt: Date.now(),
    });
  };

  const next = () => {
    if (step < QUESTIONS.length - 1) setStep(step + 1);
    else finish();
  };

  return (
    <div className="flex flex-1 flex-col">
      <div className="flex items-center justify-between">
        <div className="flex gap-1.5" aria-label={`Question ${step + 1} of ${QUESTIONS.length}`}>
          {QUESTIONS.map((_, i) => (
            <span
              key={i}
              className={cn("h-1.5 rounded-full transition-all duration-300", i === step ? "w-6 bg-accent" : "w-1.5 bg-white/25")}
            />
          ))}
        </div>
        <button type="button" onClick={() => finish(true)} className="label px-2 py-3 hover:text-text">
          Skip all
        </button>
      </div>

      <div className="flex flex-1 flex-col items-center justify-center">
      <Companion state="listening" palette="home" size={170} interactiveMark={false} priority />

      <AnimatePresence mode="wait">
        <motion.div
          key={q.key}
          className="mt-4 flex w-full flex-col items-center"
          initial={{ opacity: 0, x: 24 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -24 }}
          transition={{ duration: 0.35, ease: [0.4, 0, 0.2, 1] }}
        >
          <p className="label text-center">Quick check-in</p>
          <h1 className="mt-2 max-w-[18rem] text-center text-[26px] leading-tight font-bold tracking-[-0.02em]">{q.title}</h1>
          <p className="mt-2 max-w-[18rem] text-center text-[14px] leading-relaxed text-dim">{q.hint}</p>

          <div className="mt-6 flex flex-wrap justify-center gap-2" role={q.multi ? "group" : "radiogroup"} aria-label={q.title}>
            {q.options.map((o) => {
              const on = selected.includes(o.value);
              return (
                <button
                  key={o.value}
                  type="button"
                  role={q.multi ? "checkbox" : "radio"}
                  aria-checked={on}
                  onClick={() => toggle(o.value)}
                  className={cn(
                    "h-12 rounded-full px-5 text-[14.5px] font-semibold backdrop-blur-xl transition duration-200 active:scale-[0.97]",
                    on ? "text-text" : "text-text/80",
                  )}
                  style={glassStyle(on ? "moment" : "neutral", on ? 1.1 : 1)}
                >
                  {o.label}
                </button>
              );
            })}
          </div>
        </motion.div>
      </AnimatePresence>
      </div>

      <div className="flex flex-col gap-2 pt-6">
        <PillButton size="lg" tone="moment" icon={<IconArrowRight />} className="w-full" onClick={next}>
          {step < QUESTIONS.length - 1 ? (selected.length ? "Next" : "Skip this one") : "Done"}
        </PillButton>
        {step > 0 && (
          <button type="button" onClick={() => setStep(step - 1)} className="label py-2 hover:text-text">
            Back
          </button>
        )}
      </div>
    </div>
  );
}

/** A gentle home suggestion from the answers. */
export function suggestionFor(a: Answers | null): { text: string; href?: string } | null {
  if (!a || a.skipped) return null;
  if (a.helps.includes("visual") || a.reasons.includes("thoughts")) return { text: "When your mind races, try Flow.", href: "/flow" };
  if (a.reasons.includes("urges")) return { text: "When an urge shows up, tap “I need a moment”." };
  if (a.reasons.includes("stress") || a.helps.includes("breathing"))
    return { text: "A long exhale helps when stress builds.", href: "/session/extended-exhale" };
  return null;
}
