import type { FlowScene } from "../types";

/**
 * Golden spiral (videos pin1 / pin2, ref7.gif).
 * Points placed by the golden angle form an even sunflower disc. Nudging the angle by
 * a fraction of a degree makes spiral arms bloom, twist and dissolve.
 *
 *  • drag sideways → bend the angle (new spirals)
 *  • hold          → time pauses
 *  • tap / drag    → dots warm from white into the Flow colours, then slowly fade back
 *  • left alone    → the colour breathes in and out on its own
 *  • double-tap    → switch between solid dots and tiny rings
 */

const GOLDEN = 137.50776405;
const DEFAULT_COUNT = 480;
const LOOP_SECONDS = 14;
const DRIFT_DEGREES = 0.55;
const IDLE_AFTER = 4; // seconds without touch before the colour starts breathing
const BREATH_SECONDS = 10;

// Flow tones, inner → outer: lavender → violet → magenta
const BANDS: [number, number, number][] = [
  [214, 196, 255],
  [190, 160, 255],
  [169, 139, 255],
  [196, 120, 235],
  [226, 92, 190],
  [240, 80, 160],
];

export interface SpiralOptions {
  /** fewer dots for small previews so the spiral stays readable */
  count?: number;
  /** dot radius relative to the spacing between dots */
  dotScale?: number;
}

export function createGoldenSpiral(opts: SpiralOptions = {}): FlowScene {
  const COUNT = opts.count ?? DEFAULT_COUNT;
  const DOT = opts.dotScale ?? 0.24;
  let time = 0;
  let rotation = 0;
  let bend = 0;
  let timeScale = 1;
  let down = false;
  let rings = false;
  let pulse = 0;
  let act = 0;
  let tint = 0; // 0 white … 1 full colour
  let touchGlow = 0; // colour from touch, decays slowly
  let idle = IDLE_AFTER; // start in the "alone" state so the colour breathes from the beginning

  const touched = (amount: number) => {
    touchGlow = Math.min(1, touchGlow + amount);
    idle = 0;
  };

  return {
    resize() {},

    pointerDown() {
      down = true;
      touched(0.35);
    },
    pointerMove(_x, _y, dx, dy) {
      if (!down) return;
      bend += dx * 0.0022;
      const m = Math.hypot(dx, dy);
      act = Math.min(1, act + m * 0.012);
      touched(m * 0.004);
    },
    pointerUp() {
      down = false;
    },
    tap() {
      pulse = 1;
      act = Math.min(1, act + 0.3);
      touched(0.6);
    },
    doubleTap() {
      rings = !rings;
    },
    activity() {
      return act;
    },

    update(dt, f) {
      const speed = (f.reduce ? 0.3 : 1) * (1 - f.settle * 0.85);
      timeScale += ((down ? 0 : 1) - timeScale) * Math.min(1, dt * 4);
      time += dt * timeScale * speed;
      rotation += dt * 0.035 * timeScale * speed;
      if (!down) bend += (0 - bend) * Math.min(1, dt * 0.6);
      act = Math.max(0, act - dt * 0.7);
      pulse = Math.max(0, pulse - dt * 1.4);

      // colour: touch warms it, it cools over ~4s; when alone it breathes slowly
      if (!down) idle += dt;
      touchGlow = Math.max(0, touchGlow - dt * 0.22);
      const alone = Math.min(1, Math.max(0, (idle - IDLE_AFTER) / 3));
      const breath = 0.5 - 0.5 * Math.cos((2 * Math.PI * time) / BREATH_SECONDS);
      const target = Math.max(touchGlow, alone * breath * 0.85) * (1 - f.settle * 0.6);
      tint += (target - tint) * Math.min(1, dt * 0.9);
    },

    draw(g, w, h, f) {
      g.fillStyle = "#07070a";
      g.fillRect(0, 0, w, h);

      const cx = w / 2;
      const cy = h / 2;
      const radius = Math.min(w, h) * 0.4;

      const aura = g.createRadialGradient(cx, cy, 0, cx, cy, radius * 1.7);
      aura.addColorStop(0, `rgba(123, 92, 255, ${0.08 + 0.14 * tint})`);
      aura.addColorStop(0.6, `rgba(220, 48, 143, ${0.03 + 0.06 * tint})`);
      aura.addColorStop(1, "rgba(7, 7, 10, 0)");
      g.fillStyle = aura;
      g.fillRect(0, 0, w, h);

      const drift = DRIFT_DEGREES * (0.5 - 0.5 * Math.cos((2 * Math.PI * time) / LOOP_SECONDS));
      const angle = ((GOLDEN + drift + bend) * Math.PI) / 180;
      const step = radius / Math.sqrt(COUNT);
      // dot size follows the spacing between dots, so small previews keep clear gaps
      const unit = step * DOT;
      const alpha = 0.94 * (1 - f.settle * 0.55);
      const perBand = Math.ceil(COUNT / BANDS.length);

      for (let b = 0; b < BANDS.length; b++) {
        const [r0, g0, b0] = BANDS[b];
        const mix = (c: number) => Math.round(255 + (c - 255) * tint);
        const color = `rgba(${mix(r0)}, ${mix(g0)}, ${mix(b0)}, ${alpha})`;
        g.beginPath();
        const end = Math.min(COUNT, (b + 1) * perBand);
        for (let i = Math.max(1, b * perBand); i <= end; i++) {
          const k = Math.sqrt(i / COUNT);
          const r = step * Math.sqrt(i) * (1 + pulse * 0.05 * Math.sin(i * 0.08 + time * 6) * k);
          const theta = i * angle + rotation;
          const x = cx + r * Math.cos(theta);
          const y = cy + r * Math.sin(theta);
          const s = unit * (0.75 + 0.9 * k);
          g.moveTo(x + s, y);
          g.arc(x, y, s, 0, Math.PI * 2);
        }
        if (rings) {
          g.strokeStyle = color;
          g.lineWidth = Math.max(0.6, unit * 0.45);
          g.stroke();
        } else {
          g.fillStyle = color;
          g.fill();
        }
      }
    },
  };
}
