"use client";

import { useEffect, useState } from "react";

type Entry = { date: string; status: "Present" | "Absent" | "Holiday" | string };

const months = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];

const start = new Date("2026-03-01T00:00:00Z");
const end = new Date("2027-02-28T00:00:00Z");

function generateDays() {
  const days: { date: string; day: number; month: number; isSunday: boolean }[] = [];
  for (let d = new Date(start); d <= end; d.setUTCDate(d.getUTCDate() + 1)) {
    days.push({
      date: d.toISOString().slice(0, 10),
      day: d.getUTCDate(),
      month: d.getUTCMonth(),
      isSunday: d.getUTCDay() === 0,
    });
  }
  return days;
}

const dayBlocks = generateDays();

export function AcademicCalendar() {
  const [entries, setEntries] = useState<Entry[]>([]);

  useEffect(() => {
    const run = async () => {
      try {
        const res = await fetch("/api/attendance", { cache: "no-store" });
        const data = await res.json();
        if (data.entries) setEntries(data.entries);
      } catch {
        // ignore, fallback to empty
      }
    };
    run();
    const handler = () => run();
    window.addEventListener("attendance-updated", handler);
    return () => window.removeEventListener("attendance-updated", handler);
  }, []);

  const lookup = new Map(entries.map((e) => [e.date, e.status]));

  const statusColor = (date: string, isSunday: boolean) => {
    if (isSunday) return "bg-[#1f1f1f] text-slate-500 border border-white/5";
    const status = lookup.get(date);
    if (status === "Present") return "bg-[var(--primary)]/20 text-[var(--primary)] border border-[var(--primary)]/40 shadow-[0_0_12px_rgba(10,132,255,0.35)]";
    if (status === "Absent") return "bg-[#ff5555]/15 text-[#ff9999] border border-[#ff5555]/40 shadow-[0_0_12px_rgba(255,85,85,0.35)]";
    if (status === "Holiday") return "bg-amber-500/15 text-amber-200 border border-amber-500/30";
    return "bg-white/5 text-slate-300 border border-white/10";
  };

  const grouped: Record<number, typeof dayBlocks> = {};
  dayBlocks.forEach((d) => {
    grouped[d.month] = grouped[d.month] || [];
    grouped[d.month].push(d);
  });

  return (
    <div className="glass p-5">
      <div className="flex items-center justify-between mb-3">
        <div>
          <p className="text-xs text-slate-500 uppercase tracking-[0.2em]">AAA 2026-2027</p>
          <h3 className="text-lg font-semibold text-white">Academic Calendar</h3>
        </div>
      </div>
      <div className="grid grid-cols-2 gap-4">
        {Object.keys(grouped)
          .map((m) => parseInt(m, 10))
          .sort()
          .map((month) => (
            <div key={month}>
              <p className="mb-2 text-sm text-slate-400">{months[month]}</p>
              <div className="grid grid-cols-7 gap-1 text-xs">
                {grouped[month].map((d) => (
                  <div
                    key={d.date}
                    className={`flex h-8 items-center justify-center rounded-md ${statusColor(
                      d.date,
                      d.isSunday
                    )} ${d.isSunday ? "pointer-events-none" : ""}`}
                    title={
                      d.isSunday
                        ? "System Rest Day"
                        : lookup.get(d.date) ?? "Unmarked"
                    }
                  >
                    {d.day}
                  </div>
                ))}
              </div>
            </div>
          ))}
      </div>
      <p className="mt-3 text-xs text-slate-500">
        Sundays are system rest days (disabled). Present = electric blue, Absent = muted red, Holidays = amber.
      </p>
    </div>
  );
}

