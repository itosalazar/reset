"use client";

import { Companion } from "@/components/companion/Companion";
import { ScenePreview } from "@/components/session/ScenePreview";
import { ExperienceRow } from "@/components/ui/ExperienceRow";
import { PillarHeader, Screen, Stage, TopBar } from "@/components/ui/Layout";
import { listByPillar } from "@/content/experiences";
import { formatRange } from "@/lib/format";

export default function FlowPage() {
  const items = listByPillar("flow");
  return (
    <Screen>
      <Stage palette="flow" />
      <TopBar back="/" />
      <PillarHeader pillar="flow" title="Flow" kicker="Redirect your attention" />

      <section className="mt-6 mb-6 flex flex-col items-center text-center">
        <Companion state="exploring" palette="flow" pose="flow" size={170} priority />
        <h2 className="mt-5 max-w-[17rem] text-[22px] leading-snug font-semibold tracking-[-0.02em]">
          Give your mind somewhere else to go.
        </h2>
      </section>

      <ul className="flex flex-col gap-3">
        {items.map((exp, i) =>
          exp.engine === "flow" ? (
            <ExperienceRow
              key={exp.id}
              index={i}
              href={`/session/${exp.id}`}
              tone="flow"
              title={exp.name}
              subtitle={exp.short}
              meta={`${formatRange(exp.durations)} · touch`}
              leading={
                <span className="-ml-2 size-14 shrink-0 overflow-hidden rounded-full shadow-[inset_0_0_0_1px_rgba(255,255,255,0.2)]">
                  <ScenePreview scene={exp.scene} advance={exp.scene === "morphOrb" ? 6.5 : 5} className="block size-full" />
                </span>
              }
            />
          ) : null,
        )}
      </ul>

      <p className="mt-6 text-center text-[13px] leading-relaxed text-faint">No scores, no goals. Leave whenever you like.</p>
    </Screen>
  );
}
