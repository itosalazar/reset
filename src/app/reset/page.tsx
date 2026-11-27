"use client";

import { Companion } from "@/components/companion/Companion";
import { PillButton } from "@/components/ui/Button";
import { PillarHeader, Screen, Stage, TopBar } from "@/components/ui/Layout";

export default function ResetPillarPage() {
  return (
    <Screen>
      <Stage palette="reset" />
      <TopBar back="/" />
      <PillarHeader pillar="reset" title="Reset" kicker="Reconnect · coming soon" />
      <div className="flex flex-1 flex-col items-center justify-center text-center">
        <Companion state="resting" palette="reset" pose="reset" size={250} priority />
        <h2 className="mt-2 text-[24px] leading-tight font-semibold tracking-[-0.02em] text-balance">
          Guided reflection, relaxation and focus are on their way.
        </h2>
        <p className="mt-3 max-w-xs text-[15px] leading-relaxed text-dim">
          For now, a few slow breaths in Moment or a quiet visual in Flow can do the same.
        </p>
        <div className="mt-7 flex gap-2">
          <PillButton tone="moment" href="/moment">
            Moment
          </PillButton>
          <PillButton tone="flow" href="/flow">
            Flow
          </PillButton>
        </div>
      </div>
    </Screen>
  );
}
