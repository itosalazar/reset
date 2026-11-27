"use client";

import { Companion } from "@/components/companion/Companion";
import { PillButton } from "@/components/ui/Button";
import { Toggle } from "@/components/ui/Controls";
import { IconArrowRight } from "@/components/ui/icons";
import { PillarHeader, Screen, Stage, TopBar } from "@/components/ui/Layout";
import { RingDial } from "@/components/ui/RingDial";
import type { Experience } from "@/content/types";
import { minutes } from "@/lib/format";
import { useResetStore } from "@/lib/store";

interface Props {
  exp: Experience;
  backHref: string;
  duration: number;
  onDuration: (d: number) => void;
  noHold: boolean;
  onNoHold?: (v: boolean) => void;
  onStart: () => void;
}

export function SessionSetup({ exp, backHref, duration, onDuration, noHold, onNoHold, onStart }: Props) {
  const purpose = useResetStore((s) => s.purpose);
  const isFlow = exp.engine === "flow";

  return (
    <Screen>
      <Stage palette={exp.pillar} />
      <TopBar back={backHref} />
      <PillarHeader pillar={exp.pillar} title={exp.name} />

      <section className="mt-1 flex flex-col items-center text-center">
        <Companion state={isFlow ? "exploring" : "guiding"} palette={exp.pillar} size={150} priority />
        <p className="-mt-1 max-w-sm text-[15px] leading-relaxed font-medium text-text/85 text-balance">“{exp.intro}”</p>
        {purpose && !isFlow && (
          <p className="mt-2 max-w-sm text-[12.5px] leading-relaxed text-dim">
            <span className="label mr-2">For</span>
            {purpose}
          </p>
        )}
      </section>

      <section className="mt-4">
        <RingDial
          label="Session length"
          values={exp.durations}
          value={duration}
          onChange={onDuration}
          format={minutes}
          unit="minutes"
          tone={exp.pillar}
        />
      </section>

      <section className="mt-3 space-y-2">
        {onNoHold && (
          <div className="rounded-card border border-white/10 bg-white/[0.03] px-5">
            <Toggle checked={noHold} onChange={onNoHold} label="No holds" description="Breathe in and out evenly instead." />
          </div>
        )}
        {exp.engine === "breathing" && exp.safety && (
          <p className="px-2 text-center text-[12px] leading-relaxed text-faint">{exp.safety}</p>
        )}
        {isFlow && <p className="px-2 text-center text-[13px] leading-relaxed text-dim">{exp.hint}</p>}
      </section>

      <div className="mt-auto pt-6">
        <PillButton size="lg" tone={exp.pillar} icon={<IconArrowRight />} className="w-full" onClick={onStart}>
          Begin
        </PillButton>
      </div>
    </Screen>
  );
}
