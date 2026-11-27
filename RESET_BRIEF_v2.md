# RESET — Master Product & Design Brief (v2)

**Reset the Moment.**

- **Product type:** Character-led wellness and behavioral-interruption app
- **Platform:** Mobile-first Progressive Web App (PWA)
- **Development:** Claude Code + GitHub + Vercel
- **Initial purpose:** Personal tool, built so it can become a public product later
- **Visual references:** `/references` folder (see §09 for how each one is used)

> v2 changes in short: the character is a **luminous glow figure** you can draw in code, not an illustration waiting on artwork. The visual language is **"Aura + Instrument"**: blurred color fields with thin-line, dial-like controls. FLOW is **calm, minimal and geometric**, drawn in Canvas 2D, not colorful 3D fluid. **Sound is part of the identity**: warm, consonant pads that swell at breathing pace, generated live in the browser. The first build is a **thin end-to-end version of the whole app**, not phases 1–7 in order.
>
> The five reference videos (Pinterest links in `/references`) are described in §09 so the build agent doesn't need to open them.

---

## 01. Product vision

RESET is a personal companion that helps people interrupt unhealthy patterns, manage impulses, reduce stress, regain focus and build healthier daily habits.

The central idea: **create a pause between an impulse and an action.**

Four ways back to yourself:

1. **MOMENT**: Interrupt.
2. **RESET**: Reconnect.
3. **FLOW**: Redirect.
4. **MY SPACE**: Personalize.

It should feel personal, immersive, calm, approachable and emotionally intelligent. It should not feel clinical, and it should not look like a generic meditation app.

**Speed rule:** on a bad moment, the user must reach a breathing exercise in **one tap** from the home screen and **two taps** from a cold launch.

## 02. Target audience

Personal tool first. Keep the architecture modular for:

- People overcoming addiction and unhealthy habits.
- People experiencing anxiety, stress or compulsive behaviors.
- People wanting short breathing and meditation exercises.
- People building better mental habits and self-awareness.
- People wanting quick, calming visual distractions.

## 03. The companion

The companion is the emotional center of RESET.

### Look (from `character_ref_03/04/06/07`, `character_ref_01/02`)

A small **luminous being** that seems to be made of light, like a soft glow-in-the-dark figure or frosted glass lit from inside.

- **Silhouette:** a near-perfect round head-orb on a soft, rounded, drop-shaped body, usually seated. Limbs are minimal: soft nubs that appear only when gesturing. The silhouette must read at 48px.
- **Face:** extremely minimal. Two small dot eyes and a short line mouth, set slightly low on the head. Expressions come from a small set of interchangeable face shapes (see below), not from a drawn face.
- **Light:** the body emits light. It casts a soft pool of glow on the "floor" with a faint reflection beneath it. It has a subtle subsurface/translucent gradient (`character_ref_03`).
- **Color:** the glow takes the current pillar's color. Cyan-blue in MOMENT, amber in RESET, magenta/violet in FLOW, glow-green in MY SPACE.
- **Material in motion (video `pin5`):** the companion's body behaves like a **glowing jelly**. It can soften and morph (orb → rounded star → squircle → back) with a heat-like gradient: a bright white-hot core, colored body, and a thin rim of a second color. Use morphing for transitions, celebrating and FLOW. At rest it always returns to its own silhouette.
- **Face/widget mode (video `pin4`):** at small sizes (app icon, header, completion badge, future home-screen widget) the companion shrinks to **just the head**: a flat circle with a slowly rotating two-color gradient inside, a thin ring around it that can show progress, and the same eyes. The eyes glance around and blink, and close into happy arcs when pleased.
- **Originality:** the references show the *qualities* we want: glow, minimalism, a seated calm posture. Do **not** reproduce Smiski figures, Inside Out characters or any other existing character's proportions, poses or names. The companion needs its own proportions and its own silhouette.

### Personality
Friendly, calm, emotionally intelligent, slightly playful, supportive without being patronizing. It speaks little and expresses a lot through light and small motions.

### Face shape set (from `character_ref_02`)
- Eyes: `dot` · `wide` · `closed-arc` (calm) · `happy-caret` (^ ^) · `sleepy-line` · `sparkle`.
- Mouth: `line` · `small-o` · `soft-smile` · `none`.
- Extras: `blush` · `zzz` · `?` · tiny particles.

### States (expression + body motion + glow)
| State | Face | Body / glow |
|---|---|---|
| Idle | dot eyes, line mouth | slow float, gentle glow pulse |
| Breathing | closed-arc | **glow = breath**: brighter and larger on inhale, steady on hold, dimmer on exhale |
| Listening | wide, small-o | slight head tilt, glow leans toward the text input |
| Guiding | dot, soft-smile | small nod, nub gestures toward the exercise |
| Encouraging | happy-caret, blush | small bounce |
| Resting | sleepy-line, zzz | dimmed glow, slow sway |
| Celebrating | sparkle, soft-smile | bloom of particles, glow flare |
| Exploring | dot, eyes follow the finger | in FLOW: follows the pointer, becomes part of the scene |

### Build approach
Render the companion **in code**: SVG layers plus CSS/`motion` animation, with blur and gradient filters for the glow. No illustration is needed to start, and this *is* the intended style, not a placeholder. Keep the face and state system data-driven so hand-made SVG or Lottie assets can be swapped in later behind the same `<Companion state pillar />` API.

The companion needs a name. Use the placeholder `[COMPANION_NAME]` until one is chosen.

## 04. Onboarding

**Splash / brand reveal (every cold launch, ≤3 s, skippable by tap; from video `pin5`):** a glowing orb morphs softly on black → dissolves into a blurred aura → **"Reset the Moment."** fades in, centered, in small wide-tracked caps → a thin two-tone glowing ring draws itself closed around it, with a soft swell of the app's pad sound. The ring is the RESET mark and reappears as the completion ring (§10).

On first launch, after the splash, the companion fades in from darkness: a point of light grows into the figure.

Opening dialogue (one line at a time, tap to continue):

> "Hello. I'm here.
> I'll be your companion and guide you through moments when you need to pause, breathe, refocus, or simply find your way back.
> Thank you for showing up and taking this step.
> Before we begin, there's something I'd like to ask you."

**Why are you here?**
*"What would you like to change, protect, overcome, or make room for?"*

Free-text input. Placeholder example: *"I want to regain control of my habits and become more present in my life."* The companion shows **Listening** while the user types.

Closing dialogue:

> "Thank you for sharing that with me. I'll help you keep it in sight.
> You don't have to get everything right. Just keep giving yourself the opportunity to choose differently."

- Purpose is saved locally and can be edited at any time from MY SPACE.
- Onboarding can be skipped (purpose optional). The app must still work without one.
- The purpose is woven into session intros and completion messages. **Never** use it to create guilt or shame.

## 05. Home

- The companion at the top on a near-black stage, glowing softly.
- A large **"I need a moment"** pill → goes straight into MOMENT's default breathing session (box breathing, 2 min). This is the one-tap path.
- Four **aura tiles** in a 2×2 grid (`ref_ui5`, `ref_ui7`), one per pillar. Each is a blurred color field with a darker core, a short label and a one-word verb.
- Minimal header: wordmark, settings. No dashboards, scores or streaks.

## 06. The four pillars

Each pillar is a different *light* around the same companion: same layout grammar, different aura.

### PILLAR 01 — MOMENT · Interrupt the impulse
For urges, anxiety, racing thoughts, or needing support right now.

**Entry check-in (optional, one tap, skippable).** "What's happening right now?" as glowing orbs, each with a tiny face (`character_ref_01`): *Urge · Anxious · Overwhelmed · Restless · Low*. The choice suggests an exercise, and the user can override it.

**Exercises:** box breathing, extended-exhale breathing, physiological sigh, grounding (5-4-3-2-1), urge surfing, short distraction prompts.
**Durations:** 1–5 min, chosen on a **tick-mark ruler** (`ref_ui4`).
**Visuals:** Deep Ocean blue → cyan aura, concentric rings that expand and contract (`ref4.gif`), dot-matrix countdown.
**Optional post-session check:** "How strong is it now?" on a 0–10 tick ruler. Show it only as a gentle before/after reflection. It is never a score.

### PILLAR 02 — RESET · Reconnect with yourself
Everyday wellness, relaxation, mindfulness, reflection.

**Exercises:** guided meditation, relaxation breathing, focus sessions, reflection prompts, a daily thought, short visualizations.
**Durations:** 1–10 min.
**Visuals:** amber → warm gold aura, expanding light, radial halftone dots (`ref1`). Companion is peaceful and grounded.

### PILLAR 03 — FLOW · Redirect your attention
A collection of **interactive, tactile, generative visuals** that give attention somewhere else to go. No guidance-heavy content, no scores, no streaks.

**Style correction from the references:** FLOW is **minimal and geometric**: one or two colors, dots, lines, rings and contours on a dark field. It is hypnotic through repetition and smooth motion, not through busy, saturated, psychedelic color.

**First experiences (all Canvas 2D):**
| ID | Reference | Visual | Interaction |
|---|---|---|---|
| `golden-spiral` | videos `pin1`, `pin2`, `ref7.gif` | white dots on black, laid out by the golden angle in a disc. The angle drifts slowly, so spiral arms bloom, twist and dissolve, then return to the start (seamless 6–10 s loop) | drag sideways to bend the angle and grow new spirals; hold to freeze; release to drift back. Dots can be solid or tiny rings |
| `morph-orb` | video `pin5` | a glowing jelly blob that morphs between soft shapes with a heat gradient (white core, blue/red/amber body, thin colored rim) | drag to stretch it; tap to make it wobble; it always eases back to a sphere |
| `ripple-rings` | `ref4.gif` | concentric rings in stepped tints | tap drops a new ring wave; hold slows time |
| `constellation` | video `pin3` | a sparse dot grid; a bright hub drifts and connects to nearby dots with thin spokes | the hub follows the finger; spokes reconnect as it moves |
| `halftone-field` | `ref1` | radial dot grid | dots swell and part around the finger |
| `contours` | `ref5` | stacked topographic blobs | drag deforms the layers; they settle back |
| `loops` | `ref2` | Truchet-style continuous loops | tap a tile to rotate it; the line re-joins |

Each scene has its own **sound layer** (see §08), and touch shapes the sound gently (for example, stretching the orb opens a filter, a new ripple plays a soft tone).

Categories from v1 (Liquid, Infinite Patterns, Particle Fields, Tactile, Infinite Transformations) stay as the long-term catalogue. Each new experience is a plug-in.

**Companion in FLOW:** silent. A small glowing presence that drifts in the scene, follows the finger now and then, and reacts with light when touched.

**Session flow:** pick experience → companion one-liner → duration (1 / 3 / 5 min) → interact → optional ambient sound → visuals slowly settle → companion closing line. Exit at any time.

**Palette:** Floral Magenta `#DC308F`, Tranquil Lavender `#D0A8C9`, violet, with electric blue as a secondary.

### PILLAR 04 — MY SPACE · Your personal toolkit
Purpose (view/edit), favorites, saved FLOW experiences, saved and user-written messages, reminders, session history, preferences (sound, voice, haptics, reduced motion), **export/import backup (JSON)**.

**Visuals:** emerald → glow-green aura (`character_ref_06/07`), layered organic shapes.

## 07. Content & engine architecture

Everything is **data-driven**. New exercises and experiences are added as content files, not as new screens.

**One session runner, plug-in engines:**

```
SessionRunner (shared state machine)
  intro → setup (duration) → active → settling → complete
      │ events: phase, tick, pause, exit, complete
      ▼
Engine interface: { mount(el), start(), pause(), resume(), stop(), on(event, cb) }
  ├─ BreathingEngine  (phases: inhale/hold/exhale/hold, seconds, cycles)
  ├─ GuidedEngine     (timed script lines, optional audio)
  └─ FlowEngine       (canvas scene + pointer input, no fixed phases)
      │
      ▼
Companion + AudioBus + Haptics subscribe to runner events
```

Example exercise:
```json
{
  "id": "box-breathing",
  "pillar": "moment",
  "name": "Box breathing",
  "engine": "breathing",
  "phases": [
    { "type": "inhale", "seconds": 4 },
    { "type": "hold", "seconds": 4 },
    { "type": "exhale", "seconds": 4 },
    { "type": "hold", "seconds": 4 }
  ],
  "durations": [60, 120, 180, 300],
  "defaultDuration": 120,
  "noHoldVariant": "even-breathing",
  "intro": "Let's make some space. Follow my light.",
  "companionState": "breathing",
  "completionTag": "urge"
}
```

Example FLOW experience:
```json
{
  "id": "ripple-rings",
  "pillar": "flow",
  "name": "Ripples",
  "engine": "flow",
  "scene": "rippleRings",
  "interaction": ["tap", "hold"],
  "palette": "flow",
  "durations": [60, 180, 300],
  "soundscape": "none",
  "companionState": "exploring",
  "reducedMotion": "slow-static"
}
```

Copy (dialogue, completion messages, motivational library) lives in content files so it can be translated later.

## 08. Audio, voice & haptics

### Sonic direction (measured from the reference videos)
| Video | What it sounds like | Use in RESET |
|---|---|---|
| `pin5` "Be your energy" | warm, consonant pad (roughly F-major tones, ~175–700 Hz), no percussion; long swells with a new phrase about every 4.8 s; fades out at the end | **The RESET sound.** Main bed for MOMENT, RESET and the splash |
| `pin1` dot spiral | soft tonal chord (~220–440 Hz) that changes about every 3.3 s, gentle swells | FLOW ambient; the breathing pad |
| `pin2` dot disc | louder, airy, textured shimmer/whoosh, sustained | FLOW texture layer under touch |
| `pin3` "Networking" | deep sub-bass pulse (~40–45 Hz) every ~1.75 s with brighter ticks between | use sparingly: optional slow "heartbeat" pulse for grounding exercises, off by default |
| `pin4` face widget | silent | the companion itself makes no sound; it speaks through light |

Rules that follow from this:
- Tonal and consonant, never harsh. No drums, no melodies to follow, no notification-style dings.
- **The swell is the breath.** In MOMENT the pad's volume and filter rise on inhale and fall on exhale, so sound alone can guide breathing with eyes closed.
- Phase changes get a soft, low bell-like tone (sine with slow attack), not a click.

### Implementation
- **v1:** everything is **generated with Web Audio**, so no audio files are needed: a pad of 3–4 slightly detuned oscillators on a consonant chord → low-pass filter → slow volume/filter swell tied to the session's breath cycle; a filtered-noise layer for texture; soft sine tones for phase changes. Each pillar/scene picks a chord, brightness and texture amount from its content file.
- **Later:** prerecorded or generated voice per script line, plugged into `GuidedEngine`; optional recorded soundscapes behind the same AudioBus.
- Separate volume for voice and ambient. **Sound is on by default at a low level**, starts only after the user's first tap, and has a clear mute toggle on every session screen.
- iOS: set `navigator.audioSession.type = "playback"` where supported, so sound still plays when the phone is on silent, then test it on a real device.
- Haptic pulse on phase change where supported (Android; iOS Safari does not support vibration, so the visual cue must stand alone).
- Unlock audio on the first user tap. Keep the screen awake during sessions (Screen Wake Lock API).

## 09. Visual design system — "Aura + Instrument"

### Reference map
| File | What to take from it |
|---|---|
| `ref_ui3`, `ref_ui4`, `ref_ui7` | **Aura cards**: blurred radial gradients with a dark center; dot-matrix numerals; tick-mark ruler with an acid-lime indicator; pill buttons with a circular `+` |
| `ref_ui1`, `ref_ui2` | **Instrument language**: thin-line dials, arcs, concentric circles, mono uppercase labels, big circle + pill + rounded-tile grid |
| `ref_ui5` | Glowing-edge tiles on deep navy; light-weight large numerals ("2/7"); mono quote text |
| `ref_ui6` | Frosted glass panel over a moving gradient (modals, dialogue) |
| `ref_ui8` | Soft squircle shapes; a gradient blob as hero |
| `character_ref_*` | Companion (see §03) |
| `ref1`, `ref2`, `ref4.gif`, `ref5`, `ref7.gif` | FLOW and pillar background patterns (see §06) |
| video `pin1` / `pin2` (`v1.pinimg.com:.webloc`, `ref4.m3u` / `…2.webloc`, `ref6.m3u`) | golden-angle dot discs whose spirals bloom and dissolve in seamless loops → FLOW `golden-spiral`; tonal and airy sound |
| video `pin3` (`…3.webloc`) | instrument card: thin-ruled grid, title in wide uppercase, mono paragraph, a dot grid where a bright hub drifts and connects to nearby dots → FLOW `constellation` and the card style for MY SPACE |
| video `pin4` (`…4.webloc`) | face widget: circle with a rotating green→cyan gradient, outer ring, eyes that glance, blink and close happily; ends on an iOS Control Center → companion face mode and icon |
| video `pin5` (`…5.webloc`) | glowing jelly orb morphing with a heat gradient → dissolves to aura → "BE YOUR ENERGY" → a glowing two-tone ring draws itself → splash, completion ring, FLOW `morph-orb`, companion material; the RESET pad sound |

### Principles
- Dark-first **near-black stage** (not flat navy). Each pillar brings its own aura.
- **Color = light.** Color lives in glows and blurred fields. Controls stay mostly white lines on dark.
- **One shared accent** across the app for "you are here" indicators: acid lime `#E7FE55` (ruler needle, progress tick, active dot).
- Generous negative space, few elements per screen, minimal navigation.
- Subtle film grain (~3%) over auras so gradients feel physical and don't band.
- Slow, soft motion. Nothing snaps.

### Tokens (starting values)
```
Base
  ink        #07070A   (app background)
  surface    #121216
  line       rgba(255,255,255,0.14)
  text       #F2F2EE
  text-dim   rgba(242,242,238,0.55)
  accent     #E7FE55

Pillar auras (edge → core)
  moment     #457BF1 → #3FD0FF   core #04060E
  reset      #FF9A3C → #FFC86B   core #160902
  flow       #DC308F → #D0A8C9   (+ violet #7B5CFF) core #0E0410
  myspace    #2FD27A → #9CFF7A   core #03100A

Type
  display/body  neo-grotesk (e.g. Geist or Inter Tight); light weight for big numbers
  labels        monospace uppercase, wide tracking (e.g. Geist Mono / JetBrains Mono)
  timers        dot-matrix numerals (e.g. "Doto" on Google Fonts)

Shape
  radius: card 32 · tile 28 · pill 999 · circles for primary data
Motion
  ease-calm cubic-bezier(.4,0,.2,1) · 600–1200 ms for UI · sine curves for breath
  touch feedback: soft spring
```

Mobile first (390×844 baseline), then a centered "device column" on desktop with the aura filling the background.

### Accessibility
- `prefers-reduced-motion`: auras become static gradients; breathing shows a filling ring + text instead of scaling; FLOW scenes run slowed or as stills.
- Text contrast AA on every aura (check the light ends: lavender, gold, glow-green).
- Touch targets ≥ 44px. Every gesture-only action has a visible button alternative.

## 10. Session completion

The thin two-tone **RESET ring** from the splash draws itself closed around the companion (the session's progress ring completing), the pad resolves and swells softly, and the companion turns to **Celebrating**, then speaks:

1. Acknowledge the effort.
2. Bring back the purpose (if set).
3. Offer one line from the motivational library (tagged by context: urge, anxiety, focus, general).
4. Encourage a conscious next choice.

> "Good job giving yourself this moment.
> Remember why you started:
> *[USER'S PURPOSE]*
> An urge is not an instruction. A difficult moment doesn't define you. Every time you pause and make a conscious choice, you're creating an opportunity to change your pattern.
> Keep going. One moment at a time."

Actions: *Done* · *Another round* · *Try FLOW* · ♡ save message.

An early exit gets a warm, short line (e.g. "Even a few breaths count."), never a "you didn't finish".

## 11. Privacy & safety

- RESET is a wellness and behavior-support tool, **not** a replacement for addiction treatment or professional care. Say so plainly in onboarding (one line) and in settings.
- **"Need more support?"** is always reachable from MOMENT and settings. It links to findahelpline.com and lets the user store their *own* support contact (sponsor, friend, therapist) for one-tap call or text.
- Stop/exit is visible during every session.
- **Breath holds:** max 4 s, always optional. Every hold-based pattern has a no-hold variant. No extended retention, no hyperventilation techniques.
- No shame-based messaging, no streaks, no "you broke your streak".
- No claims about curing addiction or preventing relapse.
- All data stays on-device in v1: no account, no analytics, no backend.
- Storage caveat: iOS may clear website storage after weeks without use unless the app is **installed to the home screen**. Prompt to install, and offer JSON export.

## 12. Technical architecture

- **Next.js (App Router) + React + TypeScript**, deployed on Vercel from GitHub. Client-rendered app; no API routes in v1.
- **Tailwind CSS v4** with tokens defined in `@theme` (CSS variables).
- **`motion`** (the current name of Framer Motion) for UI and companion animation.
- **Canvas 2D** for FLOW scenes and auras when CSS isn't enough. Three.js/WebGL are **deferred** until an experience actually needs them, and the engine interface keeps that door open.
- **Web Audio API** for synthesized cues and ambience.
- **State:** a small store (e.g. Zustand with persist) for profile, purpose and preferences in `localStorage`; session history in IndexedDB (e.g. `idb-keyval`).
- **PWA:** web app manifest + icons in milestone 1; service worker/offline caching (e.g. Serwist) in milestone 2.
- Sessions are designed for the foreground. Test on real iOS and Android devices early, especially audio unlock, wake lock and installed-PWA behavior.

Suggested structure:
```
src/
  app/                    routes: /, /onboarding, /moment, /reset, /flow, /space, /session/[id]
  components/ui/          AuraCard, PillButton, TickRuler, DotMatrixNumber, Dial, GlassPanel
  components/companion/   Companion.tsx, faces.ts, states.ts
  engines/
    session/              SessionRunner (state machine + events)
    breathing/            BreathingEngine + BreathVisual
    guided/               GuidedEngine
    flow/                 FlowEngine + scenes/{rippleRings,halftoneField,particleSphere,...}
  content/                exercises/*.json, flow/*.json, messages/*.json, dialogue/*.json
  lib/                    storage, audio (AudioBus), haptics, wakeLock, a11y
  styles/                 tokens.css, globals.css
```

## 13. Roadmap — first build is a thin end-to-end version

Don't build pillar by pillar from the bottom up. **Milestone 1** delivers a deployed app where every main path works end to end:

**Milestone 1: "First light" (deployed on Vercel)**
1. Repo + Next.js scaffold, tokens, fonts, grain, near-black stage; connect GitHub → Vercel on day one.
2. `<Companion>` in code with states: idle, listening, breathing, guiding, celebrating, plus face mode (head only, rotating gradient, ring).
3. Splash / brand reveal (orb → aura → "Reset the Moment." → ring draws).
4. `AudioBus` with the generative pad, texture layer and phase tones; mute toggle.
5. Onboarding (dialogue → purpose → closing), skippable, saved locally.
6. Home: companion, "I need a moment" pill, 4 aura tiles.
7. MOMENT: `SessionRunner` + `BreathingEngine` with box breathing, extended exhale and physiological sigh; tick-ruler duration; dot-matrix timer; glow-as-breath **and swell-as-breath**; exit anytime; wake lock.
8. Completion screen: ring draws closed, purpose + message library.
9. FLOW: `FlowEngine` + 2 scenes (`golden-spiral`, `morph-orb`), each with its sound layer.
10. MY SPACE (minimal): edit purpose, sound/haptics/reduced-motion toggles, session history list.
11. RESET tile: "coming soon" state with the companion resting.
12. Manifest + icons (installable; icon = companion face mode).

**Milestone 2:** offline service worker; RESET guided sessions (text-led `GuidedEngine`); grounding and urge surfing; FLOW scenes `ripple-rings`, `constellation`, `halftone-field`; MOMENT check-in orbs; favorites; support contact.
**Milestone 3:** voice audio; ambient soundscapes; reminders; export/import; accessibility pass; real-device QA.
**Later:** WebGL/Three.js scenes, i18n (EN/ES), optional accounts & sync.

## 14. Instructions for the build agent

Before writing code:
1. Confirm the architecture above, or flag anything you'd change and why.
2. List the reusable components and the engine interfaces.
3. Name technical risks: iOS audio unlock, wake lock in standalone PWA, canvas performance on mid-range Android, storage eviction.

Then build **Milestone 1 only**, in small commits, deploying as you go. Prioritize working interactions over static mockups. Keep code modular, typed and documented. No unnecessary dependencies, backends or subscriptions. Ask before any decision that changes the product direction.

---

## The product promise

**RESET — Reset the Moment.**
One companion. Four experiences. One personal purpose.

A place to pause when things get difficult, reconnect when things feel overwhelming, redirect attention when the mind needs somewhere else to go, and build a personal toolkit for making different choices, one moment at a time.
