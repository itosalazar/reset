"use client";

import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { audio } from "@/lib/audio";
import { useHydrated, useResetStore } from "@/lib/store";
import { Splash } from "./Splash";

/**
 * Client shell: reads local data, keeps the audio bus in sync with preferences,
 * shows the splash once per cold launch, and centres the app in a device column on desktop.
 */
export function AppShell({ children }: { children: ReactNode }) {
  const hydrated = useHydrated();
  const [splash, setSplash] = useState(true);
  const sound = useResetStore((s) => s.prefs.sound);
  const volume = useResetStore((s) => s.prefs.volume);

  useEffect(() => {
    void useResetStore.persist.rehydrate();
  }, []);

  const splashDecided = useRef(false);
  useEffect(() => {
    // decide once per page load (guards React's dev double-run of effects)
    if (splashDecided.current) return;
    splashDecided.current = true;
    try {
      if (sessionStorage.getItem("reset:splash")) setSplash(false);
      else sessionStorage.setItem("reset:splash", "1");
    } catch {
      /* storage blocked: show splash anyway */
    }
  }, []);

  useEffect(() => {
    audio.configure(sound, volume);
  }, [sound, volume]);

  const endSplash = useCallback(() => setSplash(false), []);

  return (
    <>
      <div className="relative mx-auto flex min-h-dvh w-full max-w-[440px] flex-col">{hydrated ? children : null}</div>
      {splash && <Splash onDone={endSplash} />}
    </>
  );
}
