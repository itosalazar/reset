import { useEffect } from "react";
import { useReducedMotion } from "motion/react";
import { useResetStore } from "./store";

/** Haptic pulse where supported (Android). iOS Safari has no vibration API. */
export function vibrate(pattern: number | number[]): void {
  try {
    if (!useResetStore.getState().prefs.haptics) return;
    if (typeof navigator !== "undefined" && "vibrate" in navigator) navigator.vibrate(pattern);
  } catch {
    /* ignore */
  }
}

/** Keep the screen awake while `active` (Screen Wake Lock API). */
export function useWakeLock(active: boolean): void {
  useEffect(() => {
    if (!active || typeof navigator === "undefined" || !("wakeLock" in navigator)) return;
    let sentinel: WakeLockSentinel | null = null;
    let cancelled = false;

    const acquire = async () => {
      try {
        const s = await navigator.wakeLock.request("screen");
        if (cancelled) void s.release();
        else sentinel = s;
      } catch {
        /* denied or unsupported */
      }
    };
    const onVisibility = () => {
      if (document.visibilityState === "visible") void acquire();
    };

    void acquire();
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      cancelled = true;
      document.removeEventListener("visibilitychange", onVisibility);
      void sentinel?.release().catch(() => {});
    };
  }, [active]);
}

/** Reduced motion = the user's in-app choice, falling back to the system setting. */
export function useCalmMotion(): boolean {
  const system = useReducedMotion();
  const pref = useResetStore((s) => s.prefs.motion);
  return pref === "reduce" || (pref === "system" && !!system);
}

export function cn(...parts: Array<string | false | null | undefined>): string {
  return parts.filter(Boolean).join(" ");
}
