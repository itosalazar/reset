/**
 * Daily purpose reminder as a calendar event (.ics), built on the device.
 * Opening the file on iOS / Android offers "Add to Calendar"; the event repeats daily
 * with an alert at the chosen time. Nothing is sent to a server.
 */

const pad = (n: number) => String(n).padStart(2, "0");

function escapeText(s: string): string {
  return s.replace(/\\/g, "\\\\").replace(/;/g, "\\;").replace(/,/g, "\\,").replace(/\r?\n/g, "\\n");
}

/** Fold long lines at 75 octets as RFC 5545 asks (approximate by characters). */
function fold(line: string): string {
  const out: string[] = [];
  let rest = line;
  while (rest.length > 74) {
    out.push(rest.slice(0, 74));
    rest = " " + rest.slice(74);
  }
  out.push(rest);
  return out.join("\r\n");
}

function utcStamp(d: Date): string {
  return `${d.getUTCFullYear()}${pad(d.getUTCMonth() + 1)}${pad(d.getUTCDate())}T${pad(d.getUTCHours())}${pad(d.getUTCMinutes())}${pad(d.getUTCSeconds())}Z`;
}

/** Next occurrence of HH:MM in local time, as a floating local DTSTART. */
function nextLocal(time: string): string {
  const [h, m] = time.split(":").map(Number);
  const d = new Date();
  d.setHours(h || 9, m || 0, 0, 0);
  if (d.getTime() < Date.now()) d.setDate(d.getDate() + 1);
  return `${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}T${pad(d.getHours())}${pad(d.getMinutes())}00`;
}

export function buildReminderIcs(purpose: string, time: string): string {
  const text = escapeText(purpose);
  const lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//RESET//Reset the Moment//EN",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    "BEGIN:VEVENT",
    `UID:reset-purpose-${Date.now()}@reset.app`,
    `DTSTAMP:${utcStamp(new Date())}`,
    `DTSTART:${nextLocal(time)}`,
    "DURATION:PT5M",
    "RRULE:FREQ=DAILY",
    "SUMMARY:RESET · Remember why you started",
    `DESCRIPTION:${text}`,
    "TRANSP:TRANSPARENT",
    "BEGIN:VALARM",
    "ACTION:DISPLAY",
    "TRIGGER:PT0M",
    `DESCRIPTION:${text}`,
    "END:VALARM",
    "END:VEVENT",
    "END:VCALENDAR",
  ];
  return lines.map(fold).join("\r\n") + "\r\n";
}

export function downloadReminder(purpose: string, time: string): void {
  const blob = new Blob([buildReminderIcs(purpose, time)], { type: "text/calendar;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "reset-daily-reminder.ics";
  document.body.appendChild(a);
  a.click();
  a.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 10_000);
}

export function canShare(): boolean {
  return typeof navigator !== "undefined" && typeof navigator.share === "function";
}

export async function sharePurpose(purpose: string): Promise<void> {
  try {
    await navigator.share({ title: "Why I'm here", text: `Why I'm here: “${purpose}” — RESET` });
  } catch {
    /* dismissed */
  }
}
