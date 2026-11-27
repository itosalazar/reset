"use client";

import Link from "next/link";
import { motion } from "motion/react";
import { useRef } from "react";
import { PillarShape } from "@/components/brand/PillarShape";
import { glassStyle } from "@/components/ui/Button";
import { audio } from "@/lib/audio";
import { useCalmMotion } from "@/lib/device";
import { PALETTES, PILLARS, PILLAR_SHAPE, hexA, shade } from "@/lib/pillars";
import { useTiltFrame } from "@/lib/tilt";

/**
 * Home bento. Each tile is a lit colour field; its pillar shape floats large and slow
 * *underneath* a veil of the tile's colour, like something deep in water. The light and the
 * drift follow how the phone is held.
 */

const SHAPE = 150;

const LIGHT =
  "radial-gradient(60% 50% at calc(50% + var(--lx, 0) * 38%) calc(28% + var(--ly, 0) * 34%), rgba(255,255,255,0.32), rgba(255,255,255,0) 70%)";

interface Drift {
  x: number;
  y: number;
  vx: number;
  vy: number;
  rot: number;
  seed: number;
}

export function Bento() {
  const rootRef = useRef<HTMLDivElement>(null);
  const tileRefs = useRef<(HTMLAnchorElement | null)[]>([]);
  const shapeRefs = useRef<(HTMLDivElement | null)[]>([]);
  const drift = useRef<Drift[]>(PILLARS.map((_, i) => ({ x: 0, y: 0, vx: 0, vy: 0, rot: 0, seed: i * 1.7 + 0.4 })));
  const calm = useCalmMotion();

  useTiltFrame((tilt, dt, time) => {
    const root = rootRef.current;
    if (root) {
      root.style.setProperty("--lx", tilt.x.toFixed(3));
      root.style.setProperty("--ly", tilt.y.toFixed(3));
    }
    drift.current.forEach((d, i) => {
      const tile = tileRefs.current[i];
      const el = shapeRefs.current[i];
      if (!tile || !el) return;
      const w = tile.clientWidth;
      const h = tile.clientHeight;
      // slow underwater wander + a gentle lean toward where the phone tips
      const wanderX = calm ? 0 : Math.sin(time * 0.23 + d.seed) * w * 0.14 + Math.sin(time * 0.11 + d.seed * 2) * w * 0.06;
      const wanderY = calm ? 0 : Math.cos(time * 0.19 + d.seed) * h * 0.1;
      const tx = w / 2 - SHAPE / 2 + wanderX + tilt.x * w * 0.16;
      const ty = h * 0.42 - SHAPE / 2 + wanderY + tilt.y * h * 0.12;
      // soft, heavily damped spring = slow, floaty motion
      d.vx += ((tx - d.x) * 1.6 - d.vx * 2.4) * dt;
      d.vy += ((ty - d.y) * 1.6 - d.vy * 2.4) * dt;
      d.x += d.vx * dt;
      d.y += d.vy * dt;
      d.rot = calm ? 0 : Math.sin(time * 0.16 + d.seed) * 10 + d.vx * 0.08;
      el.style.transform = `translate3d(${d.x.toFixed(1)}px, ${d.y.toFixed(1)}px, 0) rotate(${d.rot.toFixed(1)}deg)`;
    });
  });

  return (
    <div ref={rootRef} className="flex flex-col gap-3">
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
        <Link
          href="/session/box-breathing?quick=1"
          onClick={() => audio.unlock()}
          className="relative flex h-[76px] flex-col items-center justify-center overflow-hidden rounded-full text-center backdrop-blur-xl transition-transform duration-200 active:scale-[0.98]"
          style={glassStyle("moment", 1.35)}
        >
          <span aria-hidden className="pointer-events-none absolute inset-0" style={{ background: LIGHT }} />
          <span className="relative text-[19px] leading-tight font-bold tracking-[-0.01em] [text-shadow:0_1px_10px_rgba(10,40,90,0.45)]">
            I need a moment
          </span>
          <span className="relative mt-0.5 text-[12px] font-semibold text-text/85">Breathe with me · 2 min</span>
        </Link>
      </motion.div>

      <nav aria-label="Pillars" className="grid grid-cols-2 gap-3">
        {PILLARS.map((p, i) => {
          const pal = PALETTES[p.id];
          return (
            <motion.div
              key={p.id}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.15 + i * 0.07, duration: 0.6, ease: [0.4, 0, 0.2, 1] }}
            >
              <Link
                ref={(el) => {
                  tileRefs.current[i] = el;
                }}
                href={p.href}
                aria-label={`${p.name} — ${p.verb}`}
                className="relative block aspect-[4/5] overflow-hidden rounded-tile transition-transform duration-200 active:scale-[0.97]"
                style={{
                  background: `radial-gradient(95% 85% at 50% 55%, ${shade(pal.edge, 0.6)} 0%, ${shade(pal.edge, 0.4)} 55%, ${shade(pal.edge, 0.15)} 100%)`,
                  boxShadow: `inset 0 1.5px 0 rgba(255,255,255,0.35), inset 0 0 0 1px rgba(255,255,255,0.1), 0 18px 44px -22px ${hexA(pal.edge, 0.7)}`,
                }}
              >
                {/* the shape, deep under the surface */}
                <div
                  ref={(el) => {
                    shapeRefs.current[i] = el;
                  }}
                  aria-hidden
                  className="pointer-events-none absolute top-0 left-0 will-change-transform"
                  style={{ opacity: 0.75, filter: "blur(1.5px) saturate(1.1)" }}
                >
                  <PillarShape shape={PILLAR_SHAPE[p.id]} size={SHAPE} glow={false} />
                </div>
                {/* the water: a veil of the tile's colour over the shape */}
                <span
                  aria-hidden
                  className="pointer-events-none absolute inset-0"
                  style={{
                    background: `radial-gradient(95% 85% at 50% 50%, ${hexA(pal.edge, 0.38)} 0%, ${hexA(pal.edge, 0.55)} 60%, ${hexA(pal.edge2, 0.75)} 125%)`,
                  }}
                />
                <span aria-hidden className="pointer-events-none absolute inset-0" style={{ background: LIGHT }} />

                <div className="relative flex h-full flex-col items-center justify-between p-4 text-center [text-shadow:0_1px_12px_rgba(0,0,0,0.35)]">
                  <span className="label text-text/80">
                    {p.index} · {p.verb}
                  </span>
                  <div>
                    <p className="text-[19px] leading-tight font-bold tracking-[0.06em] uppercase">{p.name}</p>
                    <p className="mt-1 text-[12px] leading-snug font-medium text-text/80">{p.blurb}</p>
                  </div>
                </div>
              </Link>
            </motion.div>
          );
        })}
      </nav>
    </div>
  );
}
