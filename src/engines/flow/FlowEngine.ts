import type { FlowScene, SceneFrame } from "./types";

interface EngineOptions {
  reduce?: boolean;
  /** called on a tap (short press without movement) */
  onTap?: (x: number, y: number) => void;
  /** called on every pointer event, e.g. for the companion to follow the finger */
  onPointer?: (x: number, y: number, down: boolean) => void;
  /** max device pixel ratio; lower = faster on weak phones */
  maxDpr?: number;
  /** false for previews: no touch handling */
  interactive?: boolean;
}

const TAP_MS = 260;
const TAP_MOVE = 10;
const DOUBLE_TAP_MS = 320;

/**
 * Independent visual engine for FLOW: owns the canvas, the frame loop and touch input,
 * and delegates drawing to a `FlowScene`. New experiences are new scenes, not new engines.
 */
export class FlowEngine {
  private g: CanvasRenderingContext2D;
  private width = 0;
  private height = 0;
  private dpr = 1;
  private raf = 0;
  private last = 0;
  private time = 0;
  private settle = 0;
  private running = false;
  private observer: ResizeObserver | null = null;

  private pointerId: number | null = null;
  private downAt = 0;
  private downX = 0;
  private downY = 0;
  private lastX = 0;
  private lastY = 0;
  private moved = 0;
  private lastTapAt = 0;

  constructor(
    private canvas: HTMLCanvasElement,
    private scene: FlowScene,
    private opts: EngineOptions = {},
  ) {
    const g = canvas.getContext("2d", { alpha: false });
    if (!g) throw new Error("Canvas 2D not available");
    this.g = g;
  }

  private frame(): SceneFrame {
    return { time: this.time, settle: this.settle, reduce: !!this.opts.reduce, dpr: this.dpr };
  }

  private measure = () => {
    const rect = this.canvas.getBoundingClientRect();
    this.width = Math.max(1, rect.width);
    this.height = Math.max(1, rect.height);
    this.dpr = Math.min(window.devicePixelRatio || 1, this.opts.maxDpr ?? 2);
    this.canvas.width = Math.round(this.width * this.dpr);
    this.canvas.height = Math.round(this.height * this.dpr);
    this.g.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    this.scene.resize(this.width, this.height);
    if (!this.running) this.render();
  };

  private render() {
    this.g.save();
    this.scene.draw(this.g, this.width, this.height, this.frame());
    this.g.restore();
  }

  private loop = (now: number) => {
    if (!this.running) return;
    // rAF timestamps can be slightly earlier than performance.now() at start → clamp at 0
    const dt = Math.min(0.05, Math.max(0, (now - this.last) / 1000 || 0));
    this.last = now;
    this.time += dt;
    this.scene.update(dt, this.frame());
    this.render();
    this.raf = requestAnimationFrame(this.loop);
  };

  private local(e: PointerEvent): [number, number] {
    const rect = this.canvas.getBoundingClientRect();
    return [e.clientX - rect.left, e.clientY - rect.top];
  }

  private onDown = (e: PointerEvent) => {
    if (this.pointerId !== null) return;
    this.pointerId = e.pointerId;
    try {
      this.canvas.setPointerCapture(e.pointerId);
    } catch {
      /* ignore */
    }
    const [x, y] = this.local(e);
    this.downAt = performance.now();
    this.downX = this.lastX = x;
    this.downY = this.lastY = y;
    this.moved = 0;
    this.scene.pointerDown?.(x, y);
    this.opts.onPointer?.(x, y, true);
  };

  private onMove = (e: PointerEvent) => {
    const [x, y] = this.local(e);
    if (e.pointerId !== this.pointerId) {
      if (e.pointerType === "mouse") this.opts.onPointer?.(x, y, false);
      return;
    }
    const dx = x - this.lastX;
    const dy = y - this.lastY;
    this.moved = Math.max(this.moved, Math.hypot(x - this.downX, y - this.downY));
    this.lastX = x;
    this.lastY = y;
    this.scene.pointerMove?.(x, y, dx, dy);
    this.opts.onPointer?.(x, y, true);
  };

  private onUp = (e: PointerEvent) => {
    if (e.pointerId !== this.pointerId) return;
    this.pointerId = null;
    const [x, y] = this.local(e);
    this.scene.pointerUp?.(x, y);
    this.opts.onPointer?.(x, y, false);
    const now = performance.now();
    if (now - this.downAt < TAP_MS && this.moved < TAP_MOVE) {
      if (now - this.lastTapAt < DOUBLE_TAP_MS) {
        this.scene.doubleTap?.(x, y);
        this.lastTapAt = 0;
      } else {
        this.lastTapAt = now;
      }
      this.scene.tap?.(x, y);
      this.opts.onTap?.(x, y);
    }
  };

  /** Measure and draw a single frame without starting the loop (for previews). */
  drawStill(advanceSeconds = 0): void {
    this.measure();
    const step = 1 / 30;
    for (let t = 0; t < advanceSeconds; t += step) {
      this.time += step;
      this.scene.update(step, this.frame());
    }
    this.render();
  }

  start(): void {
    if (this.running) return;
    this.running = true;
    this.measure();
    this.observer = new ResizeObserver(this.measure);
    this.observer.observe(this.canvas);
    if (this.opts.interactive !== false) {
      this.canvas.addEventListener("pointerdown", this.onDown);
      this.canvas.addEventListener("pointermove", this.onMove);
      this.canvas.addEventListener("pointerup", this.onUp);
      this.canvas.addEventListener("pointercancel", this.onUp);
    }
    this.last = performance.now();
    this.raf = requestAnimationFrame(this.loop);
  }

  setSettle(value: number): void {
    this.settle = Math.min(1, Math.max(0, value));
  }

  activity(): number {
    return this.scene.activity();
  }

  destroy(): void {
    this.running = false;
    cancelAnimationFrame(this.raf);
    this.observer?.disconnect();
    this.canvas.removeEventListener("pointerdown", this.onDown);
    this.canvas.removeEventListener("pointermove", this.onMove);
    this.canvas.removeEventListener("pointerup", this.onUp);
    this.canvas.removeEventListener("pointercancel", this.onUp);
  }
}
