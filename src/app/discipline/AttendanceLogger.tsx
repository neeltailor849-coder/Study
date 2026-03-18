"use client";

import { useEffect, useState } from "react";

type Summary = { percent: number; present: number; total: number };
type Entry = { date: string; status: "Present" | "Absent" | "Holiday" };

export function AttendanceLogger() {
  const [summary, setSummary] = useState<Summary | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [demoMode, setDemoMode] = useState(false);
  const [entries, setEntries] = useState<Entry[]>([]);

  const seedDemo = (): Entry[] => {
    const out: Entry[] = [];
    const start = new Date("2026-03-01");
    const today = new Date("2026-03-17");
    for (let d = new Date(start); d <= today; d.setDate(d.getDate() + 1)) {
      const iso = d.toISOString().slice(0, 10);
      if (iso <= "2026-03-08") out.push({ date: iso, status: "Holiday" });
      else if (iso === "2026-03-09") out.push({ date: iso, status: "Absent" });
      else if (iso === "2026-03-17") out.push({ date: iso, status: "Absent" });
      else out.push({ date: iso, status: "Present" });
    }
    return out;
  };

  const isSunday = (isoDate: string) =>
    new Date(isoDate + "T00:00:00Z").getUTCDay() === 0;

  const computeSummary = (data: Entry[]): Summary => {
    if (data.length === 0) return { percent: 100, present: 0, total: 0 };
    const entriesNonSunday = data.filter(
      (r) => new Date(r.date + "T00:00:00Z").getUTCDay() !== 0
    );
    const holidays = entriesNonSunday.filter((r) => r.status === "Holiday").length;
    const present = entriesNonSunday.filter((r) => r.status === "Present").length;
    const tracked = entriesNonSunday.length;
    const denom = Math.max(1, tracked - holidays);
    const percent = Math.round((present / denom) * 1000) / 10;
    return { percent, present, total: denom };
  };

  const load = async () => {
    try {
      const res = await fetch("/api/attendance", { cache: "no-store" });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to load attendance");
      if (data.demo) {
        setDemoMode(true);
        const stored = localStorage.getItem("attendance-demo");
        const seed = stored ? (JSON.parse(stored) as Entry[]) : seedDemo();
        localStorage.setItem("attendance-demo", JSON.stringify(seed));
        setEntries(seed);
        setSummary(computeSummary(seed));
      } else {
        setSummary({ percent: data.percent, present: data.present, total: data.total });
        setEntries(data.entries || []);
        setDemoMode(false);
      }
    } catch (err) {
      console.error("Attendance fetch error:", err);
      setDemoMode(true);
      const stored = localStorage.getItem("attendance-demo");
      const seed = stored ? (JSON.parse(stored) as Entry[]) : seedDemo();
      localStorage.setItem("attendance-demo", JSON.stringify(seed));
      setEntries(seed);
      setSummary(computeSummary(seed));
      setError((err as Error).message);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const log = async (status: "Present" | "Absent" | "Holiday") => {
    setLoading(true);
    setError(null);
    setSuccess(null);
    try {
      console.log("Logging attendance", { status });
      if (demoMode) {
        const today = new Date().toISOString().slice(0, 10);
        const updated = [
          ...entries.filter((e) => e.date !== today),
          { date: today, status },
        ];
        setEntries(updated);
        localStorage.setItem("attendance-demo", JSON.stringify(updated));
        setSummary(computeSummary(updated));
        setSuccess(`Marked ${status} for today`);
        window.dispatchEvent(new CustomEvent("attendance-updated"));
      } else {
        const res = await fetch("/api/attendance/log", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ status }),
        });
        const data = await res.json();
        if (!res.ok) {
          console.error("Attendance log failed", data);
          throw new Error(data.error || "Failed to log");
        }
        setSuccess(`Marked ${status} for today`);
        await load();
        window.dispatchEvent(new CustomEvent("attendance-updated"));
      }
    } catch (err) {
      console.error("Attendance log error (frontend):", err);
      setError((err as Error).message);
    } finally {
      setLoading(false);
    }
  };

  const percent = summary?.percent ?? 0;
  const warning = percent < 80;

  return (
    <div className={`glass p-5 space-y-3 ${warning ? "ring-2 ring-orange-400/70" : ""}`}>
      <div className="flex items-center justify-between">
        <div>
          <p className="text-xs text-slate-500">Attendance Logger</p>
          <h3 className="text-lg font-semibold text-white">CBSE Compliance</h3>
        </div>
        <div className="text-right">
          <p className={`text-4xl font-extrabold ${warning ? "text-orange-300" : "text-white"}`}>
            {percent}%
          </p>
          <p className="text-xs text-slate-500">
            Present {summary?.present ?? 0} / {summary?.total ?? 0} days
          </p>
        </div>
      </div>

      <div className="flex gap-3 flex-wrap">
        <button
          onClick={() => log("Present")}
          disabled={loading}
          className="btn px-4 py-2 text-sm min-h-[48px] bg-[var(--primary)] text-white hover:shadow-[0_12px_30px_rgba(10,132,255,0.45)] disabled:opacity-60"
        >
          {loading ? "Saving..." : "Mark Present"}
        </button>
        <button
          onClick={() => log("Absent")}
          disabled={loading}
          className="btn px-4 py-2 text-sm min-h-[48px] bg-[#ff5555] text-black hover:shadow-[0_12px_26px_rgba(255,85,85,0.45)] disabled:opacity-60"
        >
          {loading ? "Saving..." : "Mark Absent"}
        </button>
        <button
          onClick={() => log("Holiday")}
          disabled={loading}
          className="btn px-4 py-2 text-sm min-h-[48px] bg-white/10 text-slate-200 border border-white/15 hover:shadow-[0_12px_26px_rgba(255,255,255,0.15)] disabled:opacity-60"
        >
          {loading ? "Saving..." : "Official Holiday"}
        </button>
      </div>

      {error && <p className="text-xs text-[#ff7a7a]">{error}</p>}
      {success && (
        <p className="text-xs text-[#3cd67a]">
          {success}
        </p>
      )}
      <p className="text-xs text-slate-500">
        Percentage ignores Sundays and official holidays. Drops below 80% triggers neon orange urgency.
      </p>
    </div>
  );
}

