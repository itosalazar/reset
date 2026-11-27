import type { CompletionTag, PhaseType } from "./types";

/** Curated, shame-free message library (brief §10). */

export const COMPLETION_LINES: Record<CompletionTag, string[]> = {
  urge: [
    "An urge is not an instruction. A difficult moment doesn't define you. Every time you pause and make a conscious choice, you're creating an opportunity to change your pattern.",
    "Urges rise, peak and pass, like waves. You just rode one out.",
    "You put a pause between the impulse and the action. That pause is where change happens.",
  ],
  calm: [
    "Your body just got the message that it's safe to slow down.",
    "A slower breath is a small act of care. You just gave yourself one.",
    "Calm isn't something you have to chase. Sometimes it's a few breaths away.",
  ],
  general: [
    "You gave your mind somewhere softer to go. That counts.",
    "Rest is part of the work, not a break from it.",
    "Small pauses add up to a different day.",
  ],
};

export const EARLY_EXIT_LINES = [
  "Even a few breaths count.",
  "Thank you for pausing, even briefly.",
  "You can come back any time.",
];

export const PHASE_LABELS: Record<PhaseType, string> = {
  inhale: "Breathe in",
  sip: "A little more",
  hold: "Hold",
  exhale: "Breathe out",
  rest: "Rest",
};

export const ONBOARDING = {
  opening: [
    "Hello. I'm here.",
    "I'll be your companion and guide you through moments when you need to pause, breathe, refocus, or simply find your way back.",
    "Thank you for showing up and taking this step.",
    "Before we begin, there's something I'd like to ask you.",
  ],
  question: "Why are you here?",
  support: "What would you like to change, protect, overcome, or make room for?",
  placeholder: "I want to regain control of my habits and become more present in my life.",
  closing: [
    "Thank you for sharing that with me. I'll help you keep it in sight.",
    "You don't have to get everything right. Just keep giving yourself the opportunity to choose differently.",
  ],
  closingSkipped: [
    "That's okay. You can tell me whenever you're ready.",
    "You don't have to get everything right. Just keep giving yourself the opportunity to choose differently.",
  ],
  disclaimer: "RESET is a wellness companion, not a replacement for treatment or professional care.",
};

export function pick<T>(list: T[]): T {
  return list[Math.floor(Math.random() * list.length)];
}

export function greeting(date = new Date()): string {
  const h = date.getHours();
  if (h < 5) return "Still up?";
  if (h < 12) return "Good morning.";
  if (h < 18) return "Good afternoon.";
  return "Good evening.";
}
