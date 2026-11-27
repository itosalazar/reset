"use client";

import { useEffect, useRef } from "react";
import type { SceneId } from "@/content/types";
import { FlowEngine } from "@/engines/flow/FlowEngine";
import { createScene } from "@/engines/flow/scenes";
import { useCalmMotion } from "@/lib/device";

/** A live, non-interactive loop of a FLOW scene for the list page (a still frame with reduced motion). */
export function ScenePreview({ scene, advance = 6, className }: { scene: SceneId; advance?: number; className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const calm = useCalmMotion();
  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const engine = new FlowEngine(canvas, createScene(scene, { preview: true }), { maxDpr: 2, interactive: false, reduce: calm });
    if (calm) {
      engine.drawStill(advance);
      return;
    }
    engine.drawStill(advance);
    engine.start();
    return () => engine.destroy();
  }, [scene, advance, calm]);
  return <canvas ref={ref} className={className} aria-hidden />;
}
