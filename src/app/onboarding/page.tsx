"use client";

import { AnimatePresence, motion } from "motion/react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Companion } from "@/components/companion/Companion";
import type { CompanionState } from "@/components/companion/states";
import { PillButton } from "@/components/ui/Button";
import { IconArrowRight } from "@/components/ui/icons";
import { Screen, Stage } from "@/components/ui/Layout";
import { ONBOARDING } from "@/content/messages";
import { Questionnaire } from "@/components/onboarding/Questionnaire";
import { audio } from "@/lib/audio";
import { useResetStore } from "@/lib/store";

type Step = { phase: "opening" | "ask" | "quiz" | "closing"; line: number };

export default function Onboarding() {
  const router = useRouter();
  const complete = useResetStore((s) => s.completeOnboarding);
  const existing = useResetStore((s) => s.purpose);
  const setAnswers = useResetStore((s) => s.setAnswers);
  const [step, setStep] = useState<Step>({ phase: "opening", line: 0 });
  const [text, setText] = useState(existing);
  const [focused, setFocused] = useState(false);

  const closingLines = text.trim() ? ONBOARDING.closing : ONBOARDING.closingSkipped;

  const companion: CompanionState =
    step.phase === "ask" ? (focused || text ? "listening" : "guiding") : step.phase === "closing" ? "encouraging" : "idle";

  const finish = (purpose: string) => {
    complete(purpose);
    router.replace("/");
  };

  const next = () => {
    audio.unlock();
    if (step.phase === "opening") {
      if (step.line < ONBOARDING.opening.length - 1) setStep({ phase: "opening", line: step.line + 1 });
      else setStep({ phase: "ask", line: 0 });
    } else if (step.phase === "ask") {
      setStep({ phase: "quiz", line: 0 });
    } else if (step.line < closingLines.length - 1) {
      setStep({ phase: "closing", line: step.line + 1 });
    } else {
      finish(text);
    }
  };

  const line =
    step.phase === "opening" ? ONBOARDING.opening[step.line] : step.phase === "closing" ? closingLines[step.line] : null;

  return (
    <Screen>
      <Stage palette="home" />
      {step.phase === "quiz" ? (
        <div className="flex flex-1 flex-col pt-2">
          <Questionnaire
            onDone={(a) => {
              setAnswers(a);
              setStep({ phase: "closing", line: 0 });
            }}
          />
        </div>
      ) : (
      <>
      <header className="flex h-14 items-center justify-end">
        <button type="button" onClick={() => finish(text)} className="label px-2 py-3 text-text">
          Skip
        </button>
      </header>

      <div className="flex flex-1 flex-col items-center">
        <div className="pt-2">
          <Companion state={companion} palette="home" pose="hello" size={step.phase === "ask" ? 130 : 210} appear priority />
        </div>

        <AnimatePresence mode="wait">
          {line !== null ? (
            <motion.button
              key={`${step.phase}-${step.line}`}
              type="button"
              onClick={next}
              className="mt-6 flex w-full flex-1 flex-col items-center px-2 text-center"
              initial={{ opacity: 0, y: 10, filter: "blur(6px)" }}
              animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
              exit={{ opacity: 0, y: -8, filter: "blur(6px)" }}
              transition={{ duration: 0.7, ease: [0.4, 0, 0.2, 1] }}
            >
              <p className="text-[26px] leading-[1.25] font-semibold tracking-[-0.02em] text-balance">{line}</p>
              <span className="label mt-auto pt-10 pb-4 text-text">Tap to continue</span>
            </motion.button>
          ) : (
            <motion.form
              key="ask"
              className="mt-4 flex w-full flex-1 flex-col"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.7, ease: [0.4, 0, 0.2, 1] }}
              onSubmit={(e) => {
                e.preventDefault();
                next();
              }}
            >
              <h1 className="text-center text-[30px] leading-tight font-semibold tracking-[-0.02em]">
                {ONBOARDING.question}
              </h1>
              <p className="mt-2 text-center text-[15px] leading-relaxed text-dim text-balance">{ONBOARDING.support}</p>
              <label htmlFor="purpose" className="sr-only">
                Your purpose
              </label>
              <textarea
                id="purpose"
                value={text}
                onChange={(e) => setText(e.target.value)}
                onFocus={() => setFocused(true)}
                onBlur={() => setFocused(false)}
                placeholder={ONBOARDING.placeholder}
                rows={4}
                maxLength={400}
                className="mt-6 w-full resize-none rounded-card border border-white/10 bg-white/[0.04] p-5 text-[17px] leading-relaxed text-text backdrop-blur-xl placeholder:text-faint focus:border-white/25 focus:outline-none"
              />
              <p className="mt-2 px-2 text-[12px] text-faint">Stays on this device. You can change it any time.</p>
              <div className="mt-auto flex flex-col gap-2 pt-6">
                <PillButton type="submit" size="lg" tone="home" icon={<IconArrowRight />} className="w-full">
                  {text.trim() ? "Continue" : "Skip for now"}
                </PillButton>
              </div>
            </motion.form>
          )}
        </AnimatePresence>
      </div>

      {step.phase === "closing" && (
        <p className="pt-2 text-center text-[12px] leading-relaxed text-faint">{ONBOARDING.disclaimer}</p>
      )}
      </>
      )}
    </Screen>
  );
}
