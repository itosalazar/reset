"use client";

import { Companion } from "@/components/companion/Companion";
import { SupportPanel } from "@/components/ui/Controls";
import { ExperienceRow } from "@/components/ui/ExperienceRow";
import { PillarHeader, Screen, Stage, TopBar } from "@/components/ui/Layout";
import { listByPillar } from "@/content/experiences";
import { formatRange } from "@/lib/format";

export default function MomentPage() {
  const items = listByPillar("moment");
  return (
    <Screen>
      <Stage palette="moment" />
      <TopBar back="/" />
      <PillarHeader pillar="moment" title="Moment" kicker="Interrupt the impulse" />

      <section className="mt-6 mb-6 flex flex-col items-center text-center">
        <Companion state="guiding" palette="moment" pose="moment" size={170} priority />
        <h2 className="mt-5 max-w-[17rem] text-[22px] leading-snug font-semibold tracking-[-0.02em]">What would help right now?</h2>
      </section>

      <ul className="flex flex-col gap-3">
        {items.map((exp, i) => (
          <ExperienceRow
            key={exp.id}
            index={i}
            href={`/session/${exp.id}`}
            tone="moment"
            title={exp.name}
            subtitle={exp.short}
            meta={formatRange(exp.durations)}
          />
        ))}
      </ul>

      <SupportPanel className="mt-5" />
    </Screen>
  );
}
