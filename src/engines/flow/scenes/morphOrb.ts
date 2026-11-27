import type { FlowScene } from "../types";

/**
 * Morph orb (video pin5).
 * A glowing jelly that morphs sphere → rounded star → squircle → wobble, with a
 * white-hot core, violet body and a thin magenta rim. Touch deforms it with springs.
 *
 *  • drag → stretch toward the finger
 *  • tap  → wobble
 *  • it always eases back to its shape
 */

const POINTS = 120;
const SHAPE_SECONDS = 5;

type ShapeFn = (theta: number, t: number) => number;

const sphere: ShapeFn = () => 1;
const star: ShapeFn = (th) => 0.66 + 0.46 * Math.pow(Math.abs(Math.cos(2 * th)), 2.4);
const squircle: ShapeFn = (th) =>
  0.88 / Math.pow(Math.pow(Math.abs(Math.cos(th)), 4) + Math.pow(Math.abs(Math.sin(th)), 4), 0.25);
const wobble: ShapeFn = (th, t) =>
  1 + 0.08 * Math.sin(3 * th + t * 0.9) + 0.06 * Math.sin(5 * th - t * 1.3) + 0.04 * Math.sin(2 * th + t * 0.5);

const SEQUENCE: ShapeFn[] = [sphere, star, squircle, wobble];

const smooth = (x: number) => x * x * (3 - 2 * x);

function angleDiff(a: number, b: number): number {
  let d = a - b;
  while (d > Math.PI) d -= 2 * Math.PI;
  while (d < -Math.PI) d += 2 * Math.PI;
  return d;
}

export function createMorphOrb(): FlowScene {
  const offset = new Float32Array(POINTS);
  const velocity = new Float32Array(POINTS);
  const xs = new Float32Array(POINTS);
  const ys = new Float32Array(POINTS);

  let w = 0;
  let h = 0;
  let cx = 0;
  let cy = 0;
  let R = 100;
  let time = 0;
  let spin = 0;
  let down = false;
  let px = 0;
  let py = 0;
  let act = 0;
  let settleNow = 0;

  function shapeAt(theta: number): number {
    const slot = Math.max(0, time) / SHAPE_SECONDS;
    const i = Math.floor(slot) % SEQUENCE.length;
    const next = (i + 1) % SEQUENCE.length;
    const local = slot - Math.floor(slot);
    const blend = smooth(Math.min(1, Math.max(0, (local - 0.5) / 0.5)));
    const a = SEQUENCE[i](theta, time);
    const b = SEQUENCE[next](theta, time);
    const v = a + (b - a) * blend;
    return 1 + (v - 1) * (1 - settleNow);
  }

  function tracePath(g: CanvasRenderingContext2D) {
    g.beginPath();
    const mx = (xs[POINTS - 1] + xs[0]) / 2;
    const my = (ys[POINTS - 1] + ys[0]) / 2;
    g.moveTo(mx, my);
    for (let i = 0; i < POINTS; i++) {
      const n = (i + 1) % POINTS;
      g.quadraticCurveTo(xs[i], ys[i], (xs[i] + xs[n]) / 2, (ys[i] + ys[n]) / 2);
    }
    g.closePath();
  }

  return {
    resize(width, height) {
      w = width;
      h = height;
      cx = w / 2;
      cy = h * 0.47;
      R = Math.min(w, h) * 0.24;
    },

    pointerDown(x, y) {
      down = true;
      px = x;
      py = y;
    },
    pointerMove(x, y) {
      if (!down) return;
      px = x;
      py = y;
    },
    pointerUp() {
      down = false;
    },
    tap() {
      const seed = Math.random() * Math.PI * 2;
      for (let k = 0; k < POINTS; k++) {
        const th = (k / POINTS) * Math.PI * 2;
        velocity[k] += R * 1.6 * Math.sin(3 * th + seed);
      }
    },
    activity() {
      return act;
    },

    update(dt, f) {
      settleNow = f.settle;
      const speed = (f.reduce ? 0.3 : 1) * (1 - f.settle * 0.8);
      time += dt * speed;
      spin += dt * 0.08 * speed;

      const phi = Math.atan2(py - cy, px - cx);
      const dist = Math.hypot(px - cx, py - cy);
      const stiffness = 70;
      const damping = 7;
      let energy = 0;

      for (let k = 0; k < POINTS; k++) {
        const th = (k / POINTS) * Math.PI * 2;
        let target = 0;
        if (down) {
          const d = angleDiff(th, phi);
          const weight = Math.exp(-(d * d) / (2 * 0.32 * 0.32));
          const base = R * shapeAt(th - spin);
          target = Math.max(-R * 0.4, Math.min(R * 0.95, (dist - base) * weight * 0.75));
        }
        const acc = (target - offset[k]) * stiffness - velocity[k] * damping;
        velocity[k] += acc * dt;
        energy += Math.abs(offset[k]) + Math.abs(velocity[k]) * 0.05;
      }
      // integrate + light neighbour smoothing so the edge stays soft
      for (let k = 0; k < POINTS; k++) offset[k] += velocity[k] * dt;
      for (let k = 0; k < POINTS; k++) {
        const prev = offset[(k - 1 + POINTS) % POINTS];
        const next = offset[(k + 1) % POINTS];
        offset[k] = offset[k] * 0.9 + (prev + next) * 0.05;
      }
      const target = Math.min(1, energy / (POINTS * R * 0.12));
      act += (target - act) * Math.min(1, dt * 5);
    },

    draw(g, width, height, f) {
      g.fillStyle = "#07070a";
      g.fillRect(0, 0, width, height);

      for (let k = 0; k < POINTS; k++) {
        const th = (k / POINTS) * Math.PI * 2;
        const r = R * shapeAt(th - spin) + offset[k];
        xs[k] = cx + r * Math.cos(th);
        ys[k] = cy + r * Math.sin(th);
      }

      const fade = 1 - f.settle * 0.45;

      // warm bloom underneath (pin5)
      const bloom = g.createRadialGradient(cx, cy + R * 1.05, 0, cx, cy + R * 1.05, R * 1.1);
      bloom.addColorStop(0, `rgba(255, 150, 70, ${0.22 * fade})`);
      bloom.addColorStop(1, "rgba(255, 150, 70, 0)");
      g.fillStyle = bloom;
      g.fillRect(0, 0, width, height);

      g.globalAlpha = fade;

      // outer glow (soft)
      g.save();
      g.shadowColor = "rgba(120, 100, 255, 0.6)";
      g.shadowBlur = 46 * f.dpr;
      g.fillStyle = "#3b2bc4";
      tracePath(g);
      g.fill();
      g.restore();

      // body: a soft, milky core rather than a hot white spot → violet → deep indigo
      const body = g.createRadialGradient(cx - R * 0.12, cy - R * 0.16, R * 0.1, cx, cy, R * 1.4);
      body.addColorStop(0, "#d9d0ff");
      body.addColorStop(0.22, "#b7a9ff");
      body.addColorStop(0.5, "#8574ff");
      body.addColorStop(0.78, "#5134e0");
      body.addColorStop(1, "#2a1385");
      g.fillStyle = body;
      tracePath(g);
      g.fill();

      // gentle sheen at the top instead of a hard highlight
      const sheen = g.createLinearGradient(cx, cy - R * 1.1, cx, cy);
      sheen.addColorStop(0, "rgba(255, 255, 255, 0.18)");
      sheen.addColorStop(1, "rgba(255, 255, 255, 0)");
      g.fillStyle = sheen;
      tracePath(g);
      g.fill();

      // faint magenta rim on the upper-left edge
      const rim = g.createLinearGradient(cx - R, cy - R, cx + R * 0.7, cy + R * 0.7);
      rim.addColorStop(0, "rgba(255, 110, 170, 0.7)");
      rim.addColorStop(0.45, "rgba(220, 48, 143, 0.3)");
      rim.addColorStop(0.75, "rgba(220, 48, 143, 0)");
      g.save();
      g.lineWidth = 2;
      g.strokeStyle = rim;
      g.shadowColor = "rgba(255, 110, 170, 0.5)";
      g.shadowBlur = 8 * f.dpr;
      tracePath(g);
      g.stroke();
      g.restore();

      g.globalAlpha = 1;
    },
  };
}
