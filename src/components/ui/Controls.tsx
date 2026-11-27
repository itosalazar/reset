"use client";

import { audio } from "@/lib/audio";
import { cn } from "@/lib/device";
import { useResetStore } from "@/lib/store";
import { IconButton } from "./Button";
import { IconExternal, IconMute, IconSound } from "./icons";
import { Accordion } from "./Layout";
import { ONBOARDING } from "@/content/messages";

export function MuteToggle({ className }: { className?: string }) {
  const sound = useResetStore((s) => s.prefs.sound);
  const setPref = useResetStore((s) => s.setPref);
  return (
    <IconButton
      className={className}
      label={sound ? "Mute sound" : "Turn sound on"}
      onClick={() => {
        audio.unlock();
        setPref("sound", !sound);
      }}
    >
      {sound ? <IconSound /> : <IconMute />}
    </IconButton>
  );
}

export function Toggle({
  checked,
  onChange,
  label,
  description,
}: {
  checked: boolean;
  onChange: (v: boolean) => void;
  label: string;
  description?: string;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      className="flex w-full items-center justify-between gap-4 py-3 text-left"
    >
      <span>
        <span className="block text-[15px]">{label}</span>
        {description && <span className="mt-0.5 block text-[13px] text-dim">{description}</span>}
      </span>
      <span
        className={cn(
          "relative h-7 w-12 shrink-0 rounded-full border transition-colors duration-300",
          checked ? "border-accent/60 bg-[linear-gradient(100deg,rgba(143,227,255,0.45),rgba(63,176,255,0.35))]" : "border-line bg-white/5",
        )}
      >
        <span
          className={cn(
            "absolute top-1/2 size-5 -translate-y-1/2 rounded-full transition-all duration-300 ease-calm",
            checked ? "left-[24px] bg-accent shadow-[0_0_12px_rgba(143,227,255,0.75)]" : "left-[3px] bg-white/60",
          )}
        />
      </span>
    </button>
  );
}

export function Segmented<T extends string>({
  value,
  options,
  onChange,
  label,
}: {
  value: T;
  options: { value: T; label: string }[];
  onChange: (v: T) => void;
  label: string;
}) {
  return (
    <div role="radiogroup" aria-label={label} className="flex rounded-full border border-line p-1">
      {options.map((o) => (
        <button
          key={o.value}
          type="button"
          role="radio"
          aria-checked={value === o.value}
          onClick={() => onChange(o.value)}
          className={cn(
            "h-9 flex-1 rounded-full text-[13px] transition-colors duration-200",
            value === o.value ? "bg-text text-ink" : "text-dim hover:text-text",
          )}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

export function SupportPanel({ className, defaultOpen = false }: { className?: string; defaultOpen?: boolean }) {
  return (
    <Accordion title="Need more support? 💙" className={className} defaultOpen={defaultOpen} centered>
      <div className="flex flex-col items-center text-center">
      <p className="text-[15px] leading-relaxed text-text text-balance">
        If you&apos;re in crisis or thinking about harming yourself, please reach out to someone right now.
      </p>
      <a
        href="https://findahelpline.com"
        target="_blank"
        rel="noopener noreferrer"
        className="mt-4 inline-flex items-center gap-2 text-[15px] font-semibold text-accent underline-offset-4 hover:underline"
      >
        Find a helpline near you <IconExternal width={16} height={16} />
      </a>
      <p className="mt-4 text-[13px] leading-relaxed text-dim text-balance">{ONBOARDING.disclaimer}</p>
      </div>
    </Accordion>
  );
}
