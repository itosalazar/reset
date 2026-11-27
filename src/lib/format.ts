/** 125 → "2:05" */
export function clock(totalSeconds: number): string {
  const s = Math.max(0, Math.ceil(totalSeconds));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
}

/** 120 → "2", 90 → "1.5" */
export function minutes(seconds: number): string {
  const m = seconds / 60;
  return Number.isInteger(m) ? String(m) : m.toFixed(1);
}

/** [60, 300] → "1–5 MIN" */
export function formatRange(durations: number[]): string {
  const lo = minutes(Math.min(...durations));
  const hi = minutes(Math.max(...durations));
  return lo === hi ? `${lo} min` : `${lo}–${hi} min`;
}

export function shortDate(ts: number): string {
  try {
    return new Intl.DateTimeFormat(undefined, { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" }).format(ts);
  } catch {
    return new Date(ts).toLocaleString();
  }
}
