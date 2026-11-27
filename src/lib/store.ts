import { useEffect, useState } from "react";
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

/**
 * All personal data lives on this device (brief §11).
 * Persisted to localStorage; hydrated on the client only (see AppShell).
 */

export type MotionPref = "system" | "reduce" | "full";

export interface Prefs {
  sound: boolean;
  volume: number; // 0..1
  haptics: boolean;
  motion: MotionPref;
  /** iOS tilt permission was granted (Android/desktop don't need it) */
  tilt: boolean;
}

export interface SessionRecord {
  id: string;
  experienceId: string;
  pillar: string;
  name: string;
  startedAt: number;
  plannedSec: number;
  elapsedSec: number;
  completed: boolean;
}

/** Quick check-in answers (onboarding questionnaire). */
export interface Answers {
  reasons: string[];
  hardest: string | null;
  helps: string[];
  skipped?: boolean;
  completedAt: number;
}

interface ResetState {
  answers: Answers | null;
  setAnswers: (a: Answers) => void;
  onboarded: boolean;
  purpose: string;
  prefs: Prefs;
  history: SessionRecord[];
  savedMessages: string[];

  completeOnboarding: (purpose: string) => void;
  setPurpose: (purpose: string) => void;
  setPref: <K extends keyof Prefs>(key: K, value: Prefs[K]) => void;
  addRecord: (record: SessionRecord) => void;
  toggleSavedMessage: (text: string) => void;
  eraseAll: () => void;
}

export const DEFAULT_PREFS: Prefs = { sound: true, volume: 0.6, haptics: true, motion: "system", tilt: false };
const MAX_HISTORY = 300;

export const useResetStore = create<ResetState>()(
  persist(
    (set) => ({
      answers: null,
      setAnswers: (answers) => set({ answers }),
      onboarded: false,
      purpose: "",
      prefs: DEFAULT_PREFS,
      history: [],
      savedMessages: [],

      completeOnboarding: (purpose) => set({ onboarded: true, purpose: purpose.trim() }),
      setPurpose: (purpose) => set({ purpose: purpose.trim() }),
      setPref: (key, value) => set((s) => ({ prefs: { ...s.prefs, [key]: value } })),
      addRecord: (record) => set((s) => ({ history: [record, ...s.history].slice(0, MAX_HISTORY) })),
      toggleSavedMessage: (text) =>
        set((s) => ({
          savedMessages: s.savedMessages.includes(text)
            ? s.savedMessages.filter((m) => m !== text)
            : [text, ...s.savedMessages],
        })),
      eraseAll: () =>
        set({ answers: null, onboarded: false, purpose: "", prefs: DEFAULT_PREFS, history: [], savedMessages: [] }),
    }),
    {
      name: "reset-v1",
      version: 1,
      storage: createJSONStorage(() => {
        // never touch storage during server rendering
        if (typeof window === "undefined") throw new Error("no storage on server");
        return window.localStorage;
      }),
      skipHydration: true,
      partialize: (s) => ({
        answers: s.answers,
        onboarded: s.onboarded,
        purpose: s.purpose,
        prefs: s.prefs,
        history: s.history,
        savedMessages: s.savedMessages,
      }),
      merge: (persisted, current) => {
        const p = (persisted ?? {}) as Partial<ResetState>;
        return { ...current, ...p, prefs: { ...DEFAULT_PREFS, ...(p.prefs ?? {}) } };
      },
    },
  ),
);

/** True once persisted state has been read from localStorage. */
export function useHydrated(): boolean {
  const [hydrated, setHydrated] = useState(false);
  useEffect(() => {
    const unsub = useResetStore.persist.onFinishHydration(() => setHydrated(true));
    if (useResetStore.persist.hasHydrated()) setHydrated(true);
    return unsub;
  }, []);
  return hydrated;
}

export function makeId(): string {
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 9)}`;
}
