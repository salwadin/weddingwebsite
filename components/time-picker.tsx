"use client";

import { useState } from "react";
import { cn } from "@/lib/format";
import { Select } from "@/components/ui";

// An easy time picker: hour, minutes, and AM/PM as two buttons, instead of the browser's
// time box (where switching AM/PM means clicking the right segment and typing a letter).
// The value is the same "HH:MM" 24-hour string a time box gives, or "" for no time; with
// `name` it's submitted in a hidden input, so it drops into existing forms.

const HOURS = Array.from({ length: 12 }, (_, i) => i + 1);
const MINUTES = Array.from({ length: 12 }, (_, i) => String(i * 5).padStart(2, "0"));

function split(v: string) {
  const m = /^(\d{1,2}):(\d{2})/.exec(v ?? "");
  if (!m) return { hour: "", minute: "00", pm: true };
  const h = Number(m[1]);
  return { hour: String(h % 12 || 12), minute: m[2], pm: h >= 12 };
}

function join(hour: string, minute: string, pm: boolean) {
  if (!hour) return "";
  const h = (Number(hour) % 12) + (pm ? 12 : 0);
  return `${String(h).padStart(2, "0")}:${minute}`;
}

export function TimePicker({ name, value, defaultValue = "", onChange, label = "Time" }: {
  name?: string; value?: string; defaultValue?: string; onChange?: (v: string) => void; label?: string;
}) {
  const [own, setOwn] = useState(defaultValue);
  const current = value ?? own;
  const { hour, minute, pm } = split(current);
  const set = (next: Partial<{ hour: string; minute: string; pm: boolean }>) => {
    const v = join(next.hour ?? hour, next.minute ?? minute, next.pm ?? pm);
    setOwn(v);
    onChange?.(v);
  };
  // Keep a saved minute that isn't on the 5-minute list (e.g. 7:42) selectable.
  const minutes = MINUTES.includes(minute) ? MINUTES : [...MINUTES, minute].sort();

  return (
    <div className="flex items-center gap-1.5" role="group" aria-label={label}>
      {name && <input type="hidden" name={name} value={current} />}
      <Select aria-label={`${label}: hour`} value={hour} onChange={(e) => set({ hour: e.target.value })} className="w-[5.25rem]! shrink-0 pl-3">
        <option value="">--</option>
        {HOURS.map((h) => <option key={h} value={String(h)}>{h}</option>)}
      </Select>
      <span className="text-muted">:</span>
      <Select aria-label={`${label}: minutes`} value={minute} onChange={(e) => set({ minute: e.target.value })} disabled={!hour} className="w-[5.25rem]! shrink-0 pl-3">
        {minutes.map((m) => <option key={m} value={m}>{m}</option>)}
      </Select>
      <div className="flex shrink-0 rounded-xl border border-line bg-white p-0.5 text-xs font-medium">
        {([["AM", false], ["PM", true]] as const).map(([t, isPm]) => (
          <button key={t} type="button" aria-pressed={!!hour && pm === isPm} disabled={!hour} onClick={() => set({ pm: isPm })}
            className={cn("h-8 rounded-lg px-2.5 transition disabled:opacity-40", hour && pm === isPm ? "bg-ink text-ivory" : "text-ink/70 hover:bg-cream")}>{t}</button>
        ))}
      </div>
    </div>
  );
}
