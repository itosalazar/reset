"use client";

import { useEffect, useRef } from "react";
import { useResetStore } from "./store";

/**
 * Phone tilt → a shared, smoothed vector in [-1, 1].
 *  • Android: works straight away.
 *  • iOS: needs permission from a tap (My Space → "Tilt effects").
 *  • Desktop: follows the pointer instead.
 *  • Nothing available: a slow drift so the light still moves.
 */

export interface Tilt {
  x: number;
  y: number;
}

const target: Tilt = { x: 0, y: 0 };
let source: "none" | "sensor" | "pointer" = "none";
let listening = false;

function onOrientation(e: DeviceOrientationEvent) {
  if (e.gamma == null || e.beta == null) return;
  source = "sensor";
  target.x = Math.max(-1, Math.min(1, e.gamma / 35));
  // phones are usually held tilted ~40° toward the face
  target.y = Math.max(-1, Math.min(1, (e.beta - 40) / 35));
}

function onPointer(e: PointerEvent) {
  if (source === "sensor" || e.pointerType !== "mouse") return;
  source = "pointer";
  target.x = (e.clientX / window.innerWidth) * 2 - 1;
  target.y = (e.clientY / window.innerHeight) * 2 - 1;
}

function listen() {
  if (listening || typeof window === "undefined") return;
  listening = true;
  window.addEventListener("deviceorientation", onOrientation);
  window.addEventListener("pointermove", onPointer);
}

type PermissionFn = () => Promise<"granted" | "denied">;

export function tiltNeedsPermission(): boolean {
  if (typeof window === "undefined" || typeof DeviceOrientationEvent === "undefined") return false;
  return typeof (DeviceOrientationEvent as unknown as { requestPermission?: PermissionFn }).requestPermission === "function";
}

/** Call from a tap. Resolves true when tilt can be used. */
export async function requestTilt(): Promise<boolean> {
  listen();
  if (!tiltNeedsPermission()) return true;
  try {
    const result = await (DeviceOrientationEvent as unknown as { requestPermission: PermissionFn }).requestPermission();
    return result === "granted";
  } catch {
    return false;
  }
}

/**
 * Calls `onFrame(tilt, dt)` every animation frame with a smoothed tilt.
 * Returns nothing; stops on unmount.
 */
export function useTiltFrame(onFrame: (tilt: Tilt, dt: number, time: number) => void, active = true): void {
  const cb = useRef(onFrame);
  cb.current = onFrame;
  const enabled = useResetStore((s) => s.prefs.tilt);

  useEffect(() => {
    if (!active) return;
    if (enabled || !tiltNeedsPermission()) listen();
    const smooth: Tilt = { x: 0, y: 0 };
    let raf = 0;
    let last = performance.now();
    let time = 0;
    const frame = (now: number) => {
      const dt = Math.min(0.05, Math.max(0, (now - last) / 1000));
      last = now;
      time += dt;
      const t = source === "none" ? { x: Math.sin(time * 0.35) * 0.6, y: Math.cos(time * 0.27) * 0.4 } : target;
      smooth.x += (t.x - smooth.x) * Math.min(1, dt * 4);
      smooth.y += (t.y - smooth.y) * Math.min(1, dt * 4);
      cb.current(smooth, dt, time);
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
  }, [active, enabled]);
}
