# RESET — Reset the Moment.

**Live:** https://reset-dun-ten.vercel.app

A character-led wellness PWA: a small luminous companion that helps you put a pause between an impulse and an action.
Product and design brief: [`RESET_BRIEF_v2.md`](RESET_BRIEF_v2.md). (The visual reference board is kept locally, outside the repo.)

**Milestone 1 "First light"** — splash, companion, onboarding with personal purpose, home, MOMENT breathing (box, long exhale, double sigh), completion, FLOW (golden spiral, morph), MY SPACE, installable manifest. All data stays on the device.

## Run it

Requires Node 20.9+.

```bash
npm install
npm run dev        # http://localhost:3000
npm run build      # production build (what Vercel runs)
npm run typecheck
```

On a phone on the same Wi-Fi, open the "Network" URL that `npm run dev` prints. Wake lock and some audio features need HTTPS, so test those on the Vercel deployment.

### Why the scripts call `node node_modules/...`

This folder lives on a FAT32 drive, which can't hold symlinks, so `.npmrc` sets `bin-links=false`. FAT32 also makes macOS write `._*` metadata files; they're git-ignored, and Turbopack's on-disk dev and build caches are turned off in `next.config.ts` because those files break them.

## Brand

- **Font:** Montserrat everywhere (big numbers use the `numeral` utility).
- **Mark:** a white circular reset arrow on a blue gradient tile with the companion's glowing face in the centre — `components/brand/LogoMark.tsx`; the app icons are generated from it.
- **Companion & shapes:** soft 3D renders made with Higgsfield (GPT Image 2.6) from `character_ref_03/04` and `ref_ui16` — `public/companion/*-360.png|-720.png` (one per pillar colour) and `public/shapes/*.png`. The face, mouth, forehead mark and collar are a live SVG layer on top (`components/companion/`).
- **Pillars:** Moment ▲ blue · Reset ■ amber · Flow ● violet/magenta · My Space ♥ green — `components/brand/PillarShape.tsx`, `lib/pillars.ts`.
- **Accent:** light blue `#8FE3FF` (from the Begin button) for toggles, focus rings and progress markers.

Created by [Ito Salazar](https://www.itosalazar.com).

## Deploy (GitHub → Vercel)

1. Push this folder to a GitHub repo.
2. On vercel.com: **Add New → Project → Import** the repo. Framework preset: Next.js; no settings or environment variables needed.
3. Every push to `main` deploys.

## How it's built

```
src/
  app/                    routes: / · /onboarding · /moment · /flow · /reset · /space · /session/[id]
                          manifest.ts, icon.tsx, apple-icon.tsx, icons/[size] (PNG icons generated at build)
  components/
    companion/            Companion (full figure, SVG + motion), CompanionFace (face mode), states, Face
    session/              SessionScreen → SessionSetup · BreathingSession · FlowSession · Completion
    ui/                   AuraCard, PillButton, TickRuler, Stage/Screen/TopBar, controls, icons
    Splash.tsx, AppShell.tsx
  engines/
    session/SessionRunner     shared state machine: ready → running ⇄ paused → settling → complete | exited
    breathing/breath.ts       pure breath maths: phases + time → phase, progress, level 0..1
    flow/FlowEngine           canvas, DPR, frame loop, touch; scenes are plug-ins (scenes/*.ts)
  content/                experiences.ts (all exercises + FLOW experiences as data), messages.ts, types.ts
  lib/                    audio.ts (generative Web Audio bus), store.ts (zustand + localStorage), device.ts, pillars.ts
```

**One breath level drives everything.** `breathAt()` returns a 0..1 level; it feeds the companion's glow, the concentric rings and `audio.setSwell()`, so the session can be followed by light, shape or sound alone.

**Adding content**
- New breathing exercise → add an entry to `content/experiences.ts` (phases with seconds and target level).
- New FLOW experience → write a `FlowScene` in `engines/flow/scenes/`, register it in `scenes/index.ts`, add a content entry.

## Not in Milestone 1 (see brief §13)

Offline service worker · RESET guided sessions · grounding & urge surfing · more FLOW scenes · MOMENT check-in orbs · support contact · voice · reminders · export/import.
