/**
 * FLOW scene plug-in interface (brief §07).
 * A scene draws in CSS pixels; the engine handles DPR, resize, pointer input and the frame loop.
 */

export interface SceneFrame {
  /** seconds since start */
  time: number;
  /** 0..1 wind-down at the end of a session */
  settle: number;
  /** reduced-motion mode: slower, calmer */
  reduce: boolean;
  /** device pixel ratio the canvas is drawn at (canvas shadows are in device pixels) */
  dpr: number;
}

export interface FlowScene {
  resize(width: number, height: number): void;
  update(dt: number, frame: SceneFrame): void;
  draw(g: CanvasRenderingContext2D, width: number, height: number, frame: SceneFrame): void;
  pointerDown?(x: number, y: number): void;
  pointerMove?(x: number, y: number, dx: number, dy: number): void;
  pointerUp?(x: number, y: number): void;
  tap?(x: number, y: number): void;
  doubleTap?(x: number, y: number): void;
  /** 0..1 how much the user is currently interacting — drives sound texture */
  activity(): number;
}
