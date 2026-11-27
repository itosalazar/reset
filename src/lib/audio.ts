/**
 * AudioBus — everything is generated live with Web Audio (brief §08).
 *
 *  • Bed: a warm, consonant pad (detuned sine + triangle per chord note → low-pass).
 *    `setSwell(level)` maps the breath (0..1) to volume + brightness:
 *    "the swell is the breath".
 *  • Texture: airy band-passed noise for FLOW (video pin2).
 *  • Tones: soft bell-like sines for phase changes and taps.
 *
 * Browsers only allow audio after a user gesture, so call `unlock()` from a tap handler.
 */

export type SoundPreset = "home" | "moment" | "reset" | "flow" | "space";

const PRESETS: Record<SoundPreset, { chord: number[]; cutoff: number; bell: number[] }> = {
  // Fmaj7 — the "RESET sound" (video pin5)
  home: { chord: [174.61, 261.63, 329.63, 440.0], cutoff: 900, bell: [523.25, 659.25, 698.46] },
  moment: { chord: [174.61, 220.0, 261.63, 329.63], cutoff: 1000, bell: [440.0, 523.25, 349.23] },
  // Cmaj7, warm and open
  reset: { chord: [130.81, 196.0, 329.63, 493.88], cutoff: 1100, bell: [392.0, 523.25, 659.25] },
  // D add9 — brighter, a little dreamy
  flow: { chord: [146.83, 220.0, 293.66, 369.99, 440.0], cutoff: 1300, bell: [587.33, 739.99, 880.0, 659.25] },
  space: { chord: [196.0, 246.94, 293.66, 392.0], cutoff: 1000, bell: [493.88, 587.33, 783.99] },
};

const BED_LEVEL = 0.32;

interface Bed {
  preset: SoundPreset;
  filter: BiquadFilterNode;
  gain: GainNode;
  nodes: AudioScheduledSourceNode[];
  cutoff: number;
}

const clamp01 = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v);

class AudioBus {
  private ctx: AudioContext | null = null;
  private master: GainNode | null = null;
  private bed: Bed | null = null;
  private noise: { gain: GainNode; filter: BiquadFilterNode } | null = null;
  private enabled = true;
  private volume = 0.6;

  get ready(): boolean {
    return !!this.ctx && this.ctx.state === "running";
  }

  /** Must be called from inside a user gesture (tap/click/keydown). */
  unlock(): void {
    if (typeof window === "undefined") return;
    try {
      // Safari: play through the silent switch, like a media app.
      const nav = navigator as Navigator & { audioSession?: { type: string } };
      if (nav.audioSession) nav.audioSession.type = "playback";
    } catch {
      /* not supported */
    }
    if (!this.ctx) {
      const Ctor =
        window.AudioContext ??
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!Ctor) return;
      this.ctx = new Ctor();
      this.master = this.ctx.createGain();
      this.master.gain.value = this.masterLevel();
      this.master.connect(this.ctx.destination);
    }
    if (this.ctx.state !== "running") void this.ctx.resume().catch(() => {});
  }

  configure(enabled: boolean, volume: number): void {
    this.enabled = enabled;
    this.volume = clamp01(volume);
    if (this.ctx && this.master) {
      this.master.gain.setTargetAtTime(this.masterLevel(), this.ctx.currentTime, 0.15);
    }
  }

  private masterLevel(): number {
    return this.enabled ? 0.9 * this.volume : 0;
  }

  /** Start (or cross-fade to) a pad for a pillar. */
  startBed(preset: SoundPreset, fadeIn = 2.5): void {
    const ctx = this.ctx;
    const master = this.master;
    if (!ctx || !master) return;
    if (this.bed?.preset === preset) return;
    this.stopBed(1.5);

    const { chord, cutoff } = PRESETS[preset];
    const now = ctx.currentTime;

    const filter = ctx.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.value = cutoff * 0.6;
    filter.Q.value = 0.6;

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.setTargetAtTime(BED_LEVEL * 0.7, now, fadeIn / 3);

    filter.connect(gain);
    gain.connect(master);

    const nodes: AudioScheduledSourceNode[] = [];
    chord.forEach((freq, i) => {
      const voice = ctx.createGain();
      voice.gain.value = (i === 0 ? 0.9 : 0.6) / chord.length;
      voice.connect(filter);

      const sine = ctx.createOscillator();
      sine.type = "sine";
      sine.frequency.value = freq;
      sine.connect(voice);

      const tri = ctx.createOscillator();
      tri.type = "triangle";
      tri.frequency.value = freq;
      tri.detune.value = 5 + i * 2;
      const triGain = ctx.createGain();
      triGain.gain.value = 0.3;
      tri.connect(triGain);
      triGain.connect(voice);

      sine.start(now);
      tri.start(now);
      nodes.push(sine, tri);
    });

    // Slow movement in the brightness so the pad feels alive.
    const lfo = ctx.createOscillator();
    lfo.frequency.value = 0.07;
    const lfoDepth = ctx.createGain();
    lfoDepth.gain.value = cutoff * 0.12;
    lfo.connect(lfoDepth);
    lfoDepth.connect(filter.frequency);
    lfo.start(now);
    nodes.push(lfo);

    this.bed = { preset, filter, gain, nodes, cutoff };
  }

  stopBed(fade = 2): void {
    const bed = this.bed;
    const ctx = this.ctx;
    if (!bed || !ctx) return;
    this.bed = null;
    const now = ctx.currentTime;
    bed.gain.gain.setTargetAtTime(0.0001, now, fade / 4);
    bed.nodes.forEach((n) => {
      try {
        n.stop(now + fade + 0.2);
      } catch {
        /* already stopped */
      }
    });
    window.setTimeout(() => {
      try {
        bed.gain.disconnect();
      } catch {
        /* ignore */
      }
    }, (fade + 0.5) * 1000);
  }

  /** Breath level 0..1 → pad volume and brightness. */
  setSwell(level: number, timeConstant = 0.3): void {
    const bed = this.bed;
    const ctx = this.ctx;
    if (!bed || !ctx) return;
    const l = clamp01(level);
    const now = ctx.currentTime;
    bed.gain.gain.setTargetAtTime(BED_LEVEL * (0.35 + 0.65 * l), now, timeConstant);
    bed.filter.frequency.setTargetAtTime(bed.cutoff * (0.45 + 1.0 * l), now, timeConstant);
  }

  /** Airy texture layer, 0..1. */
  setTexture(amount: number): void {
    const ctx = this.ctx;
    const master = this.master;
    if (!ctx || !master) return;
    if (!this.noise) {
      const length = ctx.sampleRate * 2;
      const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < length; i++) data[i] = Math.random() * 2 - 1;
      const src = ctx.createBufferSource();
      src.buffer = buffer;
      src.loop = true;
      const filter = ctx.createBiquadFilter();
      filter.type = "bandpass";
      filter.frequency.value = 1800;
      filter.Q.value = 0.5;
      const gain = ctx.createGain();
      gain.gain.value = 0;
      src.connect(filter);
      filter.connect(gain);
      gain.connect(master);
      src.start();
      this.noise = { gain, filter };
    }
    const a = clamp01(amount);
    const now = ctx.currentTime;
    this.noise.gain.gain.setTargetAtTime(0.07 * a, now, 0.25);
    this.noise.filter.frequency.setTargetAtTime(1200 + 2200 * a, now, 0.4);
  }

  /** Soft bell: a sine with a quiet octave partial and a slow release. */
  tone(freq: number, opts: { gain?: number; release?: number } = {}): void {
    const ctx = this.ctx;
    const master = this.master;
    if (!ctx || !master) return;
    const { gain = 0.14, release = 2.2 } = opts;
    const now = ctx.currentTime;
    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, now);
    env.gain.exponentialRampToValueAtTime(gain, now + 0.05);
    env.gain.exponentialRampToValueAtTime(0.0001, now + release);
    env.connect(master);

    const fundamental = ctx.createOscillator();
    fundamental.type = "sine";
    fundamental.frequency.value = freq;
    fundamental.connect(env);

    const partial = ctx.createOscillator();
    partial.type = "sine";
    partial.frequency.value = freq * 2.003;
    const partialGain = ctx.createGain();
    partialGain.gain.value = 0.18;
    partial.connect(partialGain);
    partialGain.connect(env);

    fundamental.start(now);
    partial.start(now);
    fundamental.stop(now + release + 0.1);
    partial.stop(now + release + 0.1);
  }

  /** A bell from the preset's palette: index picks the note. */
  bell(preset: SoundPreset, index: number, opts?: { gain?: number; release?: number }): void {
    const notes = PRESETS[preset].bell;
    this.tone(notes[((index % notes.length) + notes.length) % notes.length], opts);
  }
}

export const audio = new AudioBus();
