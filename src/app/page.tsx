"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { suggestionFor } from "@/components/onboarding/Questionnaire";
import { motion } from "motion/react";
import { useEffect, useState } from "react";
import { LogoMark } from "@/components/brand/LogoMark";
import { PillarShape } from "@/components/brand/PillarShape";
import { Companion } from "@/components/companion/Companion";
import { Bento } from "@/components/home/Bento";
import { IconButton } from "@/components/ui/Button";
import { Screen, Stage } from "@/components/ui/Layout";
import { greeting } from "@/content/messages";
import { useResetStore } from "@/lib/store";

export default function Home() {
  const router = useRouter();
  const onboarded = useResetStore((s) => s.onboarded);
  const answers = useResetStore((s) => s.answers);
  const suggestion = suggestionFor(answers);
  const [hello] = useState(() => greeting());

  useEffect(() => {
    if (!onboarded) router.replace("/onboarding");
    else if (!answers) router.replace("/questionnaire");
  }, [onboarded, answers, router]);

  if (!onboarded) return null;

  return (
    <Screen>
      <Stage palette="home" />

      <header className="flex h-14 items-center justify-between">
        <span className="flex items-center gap-2">
          <LogoMark size={30} />
          <span className="text-[13px] font-bold tracking-[0.42em]">RESET</span>
        </span>
        <IconButton label="My Space" href="/space" className="size-12">
          <PillarShape shape="heart" size={26} glow={false} />
        </IconButton>
      </header>

      <section className="flex flex-col items-center pb-5 text-center">
        <Companion state="idle" palette="home" pose="hello" size={190} priority />
        <motion.p
          className="-mt-1 text-[24px] font-semibold tracking-[-0.02em]"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.3, duration: 0.8 }}
        >
          {hello}
        </motion.p>
        {suggestion?.href ? (
          <Link href={suggestion.href} className="mt-1 text-[14px] font-medium text-dim underline-offset-4 hover:underline">
            {suggestion.text}
          </Link>
        ) : (
          <p className="mt-1 text-[14px] font-medium text-dim">{suggestion?.text ?? "I’m here whenever you need a pause."}</p>
        )}
      </section>

      <Bento />

      <footer className="mt-auto pt-6 text-center text-[11.5px] leading-relaxed text-faint">
        <p>A wellness companion, not a replacement for professional care.</p>
        <p className="mt-1">
          Created by{" "}
          <a href="https://www.itosalazar.com" target="_blank" rel="noopener noreferrer" className="text-dim underline-offset-4 hover:underline">
            Ito Salazar
          </a>
        </p>
      </footer>
    </Screen>
  );
}
