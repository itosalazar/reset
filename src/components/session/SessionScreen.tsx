"use client";

import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { getExperience } from "@/content/experiences";
import type { Experience } from "@/content/types";
import { audio } from "@/lib/audio";
import { makeId, useResetStore } from "@/lib/store";
import { BreathingSession } from "./BreathingSession";
import { Completion, EarlyExit } from "./Completion";
import { FlowSession } from "./FlowSession";
import { SessionSetup } from "./SessionSetup";

/**
 * One screen per session: setup → active → complete (or exited).
 * The active part is the engine for the experience: breathing or flow.
 */

type Stage = "setup" | "active" | "complete" | "exited";

export function SessionScreen({ id, initialDuration, quick }: { id: string; initialDuration?: number; quick: boolean }) {
  const router = useRouter();
  const base = getExperience(id) as Experience;
  const addRecord = useResetStore((s) => s.addRecord);

  const [noHold, setNoHold] = useState(false);
  const variant =
    noHold && base.engine === "breathing" && base.noHoldVariant ? getExperience(base.noHoldVariant) : undefined;
  const exp: Experience = variant ?? base;

  const [duration, setDuration] = useState(initialDuration ?? base.defaultDuration);
  const [stage, setStage] = useState<Stage>(quick ? "active" : "setup");
  const [round, setRound] = useState(0);
  const startedAt = useRef(Date.now());

  const backHref = quick ? "/" : base.pillar === "flow" ? "/flow" : "/moment";

  const start = () => {
    audio.unlock();
    startedAt.current = Date.now();
    setStage("active");
  };

  const finish = (elapsed: number, completed: boolean) => {
    addRecord({
      id: makeId(),
      experienceId: exp.id,
      pillar: exp.pillar,
      name: exp.name,
      startedAt: startedAt.current,
      plannedSec: duration,
      elapsedSec: Math.round(elapsed),
      completed,
    });
    if (completed) {
      setStage("complete");
    } else {
      setStage("exited");
      window.setTimeout(() => router.push(backHref), 2200);
    }
  };

  if (stage === "setup") {
    return (
      <SessionSetup
        exp={exp}
        backHref={backHref}
        duration={duration}
        onDuration={setDuration}
        noHold={noHold}
        onNoHold={base.engine === "breathing" && base.noHoldVariant ? setNoHold : undefined}
        onStart={start}
      />
    );
  }

  if (stage === "active") {
    return exp.engine === "breathing" ? (
      <BreathingSession key={round} exp={exp} duration={duration} onFinish={finish} />
    ) : (
      <FlowSession key={round} exp={exp} duration={duration} onFinish={finish} />
    );
  }

  if (stage === "complete") {
    return (
      <Completion
        exp={exp}
        onDone={() => router.push("/")}
        onAgain={() => {
          audio.unlock();
          startedAt.current = Date.now();
          setRound((r) => r + 1);
          setStage("active");
        }}
      />
    );
  }

  return <EarlyExit pillar={exp.pillar} onBack={() => router.push(backHref)} />;
}
