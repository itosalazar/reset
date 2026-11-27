"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { Suspense } from "react";
import { Questionnaire } from "@/components/onboarding/Questionnaire";
import { Screen, Stage } from "@/components/ui/Layout";
import { useResetStore } from "@/lib/store";

function QuestionnaireScreen() {
  const router = useRouter();
  const from = useSearchParams().get("from");
  const setAnswers = useResetStore((s) => s.setAnswers);
  return (
    <Screen>
      <Stage palette="home" />
      <Questionnaire
        onDone={(a) => {
          setAnswers(a);
          router.replace(from === "space" ? "/space" : "/");
        }}
      />
    </Screen>
  );
}

export default function QuestionnairePage() {
  return (
    <Suspense>
      <QuestionnaireScreen />
    </Suspense>
  );
}
