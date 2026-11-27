import { useSyncExternalStore } from "react";

/**
 * Shared session state machine (brief §07).
 *
 *   ready → running ⇄ paused → settling → complete
 *                 └──────────────→ exited
 *
 * Engines (breathing, flow) read `elapsed()` every frame and call `tick()`.
 * Time excludes pauses. `settling` is a short wind-down after the planned duration.
 */

export type RunnerStatus = "ready" | "running" | "paused" | "settling" | "complete" | "exited";

export class SessionRunner {
  status: RunnerStatus = "ready";
  private startedAt = 0;
  private pauseStart = 0;
  private pausedTotal = 0;
  private frozen: number | null = null;
  private listeners = new Set<() => void>();

  constructor(
    readonly durationSec: number,
    readonly settleSec = 4,
  ) {}

  subscribe = (listener: () => void): (() => void) => {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  };

  getStatus = (): RunnerStatus => this.status;

  private setStatus(next: RunnerStatus) {
    if (this.status === next) return;
    this.status = next;
    this.listeners.forEach((l) => l());
  }

  start(): void {
    this.startedAt = performance.now();
    this.pausedTotal = 0;
    this.frozen = null;
    this.setStatus("running");
  }

  pause(): void {
    if (this.status !== "running") return;
    this.pauseStart = performance.now();
    this.setStatus("paused");
  }

  resume(): void {
    if (this.status !== "paused") return;
    this.pausedTotal += performance.now() - this.pauseStart;
    this.setStatus("running");
  }

  /** Seconds of active session time. */
  elapsed(): number {
    if (this.frozen !== null) return this.frozen;
    if (this.status === "ready") return 0;
    const now = this.status === "paused" ? this.pauseStart : performance.now();
    return Math.max(0, (now - this.startedAt - this.pausedTotal) / 1000);
  }

  remaining(): number {
    return Math.max(0, this.durationSec - this.elapsed());
  }

  progress(): number {
    return Math.min(1, this.elapsed() / this.durationSec);
  }

  /** 0..1 through the wind-down, 0 before it starts. */
  settleProgress(): number {
    if (this.status !== "settling" && this.status !== "complete") return 0;
    return Math.min(1, Math.max(0, (this.elapsed() - this.durationSec) / this.settleSec));
  }

  /** Call once per frame. */
  tick(): void {
    if (this.status === "running" && this.elapsed() >= this.durationSec) {
      this.setStatus("settling");
    } else if (this.status === "settling" && this.elapsed() >= this.durationSec + this.settleSec) {
      this.frozen = this.elapsed();
      this.setStatus("complete");
    }
  }

  exit(): void {
    if (this.status === "complete" || this.status === "exited") return;
    this.frozen = this.elapsed();
    this.setStatus("exited");
  }
}

export function useRunnerStatus(runner: SessionRunner): RunnerStatus {
  return useSyncExternalStore(runner.subscribe, runner.getStatus, runner.getStatus);
}
