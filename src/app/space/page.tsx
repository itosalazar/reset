"use client";

import { AnimatePresence, motion } from "motion/react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { LogoMark } from "@/components/brand/LogoMark";
import { PillarShape } from "@/components/brand/PillarShape";
import { Companion } from "@/components/companion/Companion";
import { AuraCard } from "@/components/ui/AuraCard";
import { PillButton } from "@/components/ui/Button";
import { IconHeart } from "@/components/ui/icons";
import { Segmented, SupportPanel, Toggle } from "@/components/ui/Controls";
import { Accordion, GlassPanel, PillarHeader, Screen, Stage, TopBar } from "@/components/ui/Layout";
import { QUESTIONS } from "@/components/onboarding/Questionnaire";
import { ONBOARDING } from "@/content/messages";
import { audio } from "@/lib/audio";
import { clock, shortDate } from "@/lib/format";
import { canShare, downloadReminder, sharePurpose } from "@/lib/reminder";
import type { MotionPref } from "@/lib/store";
import { useResetStore } from "@/lib/store";
import { requestTilt, tiltNeedsPermission } from "@/lib/tilt";

function labelFor(value: string): string {
  for (const q of QUESTIONS) {
    const o = q.options.find((x) => x.value === value);
    if (o) return o.label;
  }
  return value;
}

export default function SpacePage() {
  const router = useRouter();
  const purpose = useResetStore((s) => s.purpose);
  const setPurpose = useResetStore((s) => s.setPurpose);
  const prefs = useResetStore((s) => s.prefs);
  const setPref = useResetStore((s) => s.setPref);
  const history = useResetStore((s) => s.history);
  const saved = useResetStore((s) => s.savedMessages);
  const toggleSaved = useResetStore((s) => s.toggleSavedMessage);
  const eraseAll = useResetStore((s) => s.eraseAll);
  const answers = useResetStore((s) => s.answers);

  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(purpose);
  const [reminderOpen, setReminderOpen] = useState(false);
  const [time, setTime] = useState("09:00");
  const [added, setAdded] = useState(false);

  return (
    <Screen>
      <Stage palette="space" strength={1.3} />
      <TopBar back="/" />
      <PillarHeader pillar="space" title="My Space" kicker="Personalize" />

      <section className="flex flex-col items-center text-center">
        <Companion state="encouraging" palette="space" pose="space" size={190} priority />
      </section>

      {/* ── Why I'm here: the heart of My Space ───────────── */}
      <AuraCard palette="space" focus="50% 40%" className="mt-4 px-6 pt-7 pb-6 text-center">
        <div className="flex items-center justify-center gap-2">
          <PillarShape shape="heart" size={24} glow={false} />
          <p className="label text-text">Why I&apos;m here</p>
        </div>

        <AnimatePresence mode="wait" initial={false}>
          {editing ? (
            <motion.form
              key="edit"
              className="mt-4"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onSubmit={(e) => {
                e.preventDefault();
                setPurpose(draft);
                setEditing(false);
              }}
            >
              <label htmlFor="purpose-edit" className="sr-only">
                Your purpose
              </label>
              <textarea
                id="purpose-edit"
                autoFocus
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                rows={4}
                maxLength={400}
                placeholder={ONBOARDING.placeholder}
                className="w-full resize-none rounded-2xl border border-white/20 bg-black/25 p-4 text-center text-[17px] leading-relaxed font-medium placeholder:text-text/40 focus:border-white/40 focus:outline-none"
              />
              <div className="mt-4 flex justify-center gap-2">
                <PillButton type="submit" tone="space">
                  Save
                </PillButton>
                <PillButton onClick={() => setEditing(false)}>Cancel</PillButton>
              </div>
            </motion.form>
          ) : (
            <motion.div key="view" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              <p className="mt-4 text-[23px] leading-[1.3] font-semibold tracking-[-0.02em] text-balance">
                {purpose ? `“${purpose}”` : "What would you like to change, protect, overcome, or make room for?"}
              </p>
              <div className="mt-6 flex flex-wrap justify-center gap-2">
                <PillButton
                  onClick={() => {
                    setDraft(purpose);
                    setEditing(true);
                  }}
                >
                  {purpose ? "Edit" : "Write it"}
                </PillButton>
                {purpose && (
                  <PillButton tone="space" onClick={() => setReminderOpen((v) => !v)}>
                    Daily reminder
                  </PillButton>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <AnimatePresence initial={false}>
          {reminderOpen && purpose && !editing && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="overflow-hidden"
            >
              <div className="mt-5 rounded-2xl border border-white/15 bg-black/25 p-4">
                <p className="text-[13.5px] leading-relaxed text-text/85">
                  Add your purpose to your phone&apos;s calendar as a daily alert.
                </p>
                <label className="mt-3 flex items-center justify-center gap-3">
                  <span className="label text-text/80">Every day at</span>
                  <input
                    type="time"
                    value={time}
                    onChange={(e) => setTime(e.target.value)}
                    className="rounded-full border border-white/20 bg-white/10 px-4 py-2 text-[16px] font-semibold text-text [color-scheme:dark]"
                  />
                </label>
                <div className="mt-4 flex flex-wrap justify-center gap-2">
                  <PillButton
                    tone="space"
                    onClick={() => {
                      downloadReminder(purpose, time);
                      setAdded(true);
                    }}
                  >
                    Add to calendar
                  </PillButton>
                  {canShare() && <PillButton onClick={() => void sharePurpose(purpose)}>Share</PillButton>}
                </div>
                {added && (
                  <p className="mt-3 text-[12px] leading-relaxed text-text/70">
                    Open the downloaded file and choose “Add to Calendar”. It repeats every day.
                  </p>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </AuraCard>

      <div className="mt-4 flex flex-col gap-4">
        {/* preferences */}
        <GlassPanel>
          <p className="label">Preferences</p>
          <div className="mt-2 divide-y divide-white/10">
            <Toggle
              checked={prefs.sound}
              onChange={(v) => {
                audio.unlock();
                setPref("sound", v);
              }}
              label="Sound"
              description="Soft pads and tones that follow your breath."
            />
            {prefs.sound && (
              <label className="flex items-center gap-4 py-3">
                <span className="text-[15px] font-medium">Volume</span>
                <input
                  type="range"
                  min={0}
                  max={1}
                  step={0.05}
                  value={prefs.volume}
                  onChange={(e) => setPref("volume", Number(e.target.value))}
                  onPointerDown={() => audio.unlock()}
                  className="h-1 flex-1 cursor-pointer accent-[#8fe3ff]"
                />
              </label>
            )}
            <Toggle
              checked={prefs.haptics}
              onChange={(v) => setPref("haptics", v)}
              label="Haptics"
              description="A gentle pulse on each breath change (Android)."
            />
            {tiltNeedsPermission() && (
              <Toggle
                checked={prefs.tilt}
                onChange={async (v) => {
                  if (!v) return setPref("tilt", false);
                  setPref("tilt", await requestTilt());
                }}
                label="Tilt effects"
                description="The home tiles' light and shapes follow how you hold your phone."
              />
            )}
            <div className="py-3">
              <p className="mb-3 text-[15px] font-medium">Motion</p>
              <Segmented<MotionPref>
                label="Motion"
                value={prefs.motion}
                onChange={(v) => setPref("motion", v)}
                options={[
                  { value: "system", label: "System" },
                  { value: "reduce", label: "Reduced" },
                  { value: "full", label: "Full" },
                ]}
              />
            </div>
          </div>
        </GlassPanel>

        {/* saved messages */}
        <GlassPanel>
          <div className="flex items-center gap-2">
            <IconHeart filled width={16} height={16} className="text-accent" />
            <p className="label">Saved messages</p>
          </div>
          {saved.length === 0 ? (
            <p className="mt-3 text-[14px] leading-relaxed text-dim">
              After a session, tap “Save this message” to keep the words that helped you here.
            </p>
          ) : (
            <ul className="mt-3 flex flex-col divide-y divide-white/10">
              {saved.map((m) => (
                <li key={m} className="flex items-start gap-3 py-3">
                  <p className="flex-1 text-[15px] leading-relaxed">{m}</p>
                  <button
                    type="button"
                    onClick={() => toggleSaved(m)}
                    aria-label="Remove from saved messages"
                    title="Remove from saved messages"
                    className="grid size-9 shrink-0 place-items-center rounded-full text-accent transition hover:bg-white/5 active:scale-90"
                  >
                    <IconHeart filled width={18} height={18} />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </GlassPanel>

        {/* history */}
        <Accordion
          title="Your sessions"
          right={<span className="text-[12px] font-semibold tabular-nums text-dim">{history.length}</span>}
        >
          {history.length === 0 ? (
            <p className="text-[14px] text-dim">Your sessions will appear here.</p>
          ) : (
            <ul className="divide-y divide-white/10">
              {history.slice(0, 30).map((h) => (
                <li key={h.id} className="flex items-center justify-between gap-3 py-3">
                  <div className="min-w-0">
                    <p className="truncate text-[15px] font-medium">{h.name}</p>
                    <p className="mt-0.5 text-[11px] text-faint">{shortDate(h.startedAt)}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-[14px] font-semibold tabular-nums">{clock(h.elapsedSec)}</p>
                    <p className="mt-0.5 text-[11px] text-faint">{h.completed ? "Completed" : "Paused early"}</p>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </Accordion>

        {/* quick check-in */}
        <Accordion title="Your check-in">
          {answers && !answers.skipped ? (
            <div className="flex flex-wrap gap-2">
              {[...answers.reasons, ...(answers.hardest ? [answers.hardest] : []), ...answers.helps].map((v) => (
                <span key={v} className="rounded-full border border-white/15 bg-white/5 px-3 py-1.5 text-[12.5px] font-medium">
                  {labelFor(v)}
                </span>
              ))}
            </div>
          ) : (
            <p className="text-[14px] text-dim">You haven&apos;t answered the quick questions yet.</p>
          )}
          <PillButton href="/questionnaire?from=space" tone="space" className="mt-4">
            {answers && !answers.skipped ? "Retake the quick questions" : "Answer the quick questions"}
          </PillButton>
        </Accordion>

        <SupportPanel />

        <footer className="flex flex-col items-center gap-2 pt-2 pb-4 text-center">
          <LogoMark size={28} />
          <p className="text-[12px] text-faint">Everything stays on this device. No account, no tracking.</p>
          <p className="text-[12.5px] text-dim">
            Created by{" "}
            <a
              href="https://www.itosalazar.com"
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold text-text underline-offset-4 hover:underline"
            >
              Ito Salazar
            </a>
            <span className="text-faint"> · </span>
            <a href="https://www.itosalazar.com" target="_blank" rel="noopener noreferrer" className="underline-offset-4 hover:underline">
              www.itosalazar.com
            </a>
          </p>
          <button
            type="button"
            className="label mt-2 py-3 text-faint hover:text-text"
            onClick={() => {
              if (window.confirm("Erase your purpose, preferences and history from this device? This can't be undone.")) {
                eraseAll();
                router.replace("/onboarding");
              }
            }}
          >
            Erase all data
          </button>
        </footer>
      </div>
    </Screen>
  );
}
