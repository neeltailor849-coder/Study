"use client";

import { useEffect, useState } from "react";
import { EnergyCore } from "./EnergyCore";
import { ChartPanel } from "./ChartPanel";
import { AttendanceWidget } from "./AttendanceWidget";
import { FocusMode } from "./FocusMode";
import { AttendanceLogger } from "./AttendanceLogger";
import { AcademicCalendar } from "./AcademicCalendar";
import { Loader2 } from "lucide-react";

type HoursPoint = { date: string; hours: number };

export default function DisciplinePage() {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [streak, setStreak] = useState<{ current_streak?: number; last_activity?: string }>({});
  const [attendance, setAttendance] = useState<{ total_days?: number; attended_days?: number }>({});
  const [hours, setHours] = useState<HoursPoint[]>([]);

  useEffect(() => {
    const run = async () => {
      try {
        const res = await fetch("/api/discipline-data", { cache: "no-store" });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || "Failed to load");
        setStreak(data.streak || {});
        setAttendance(data.attendance || {});
        setHours(data.hours || []);
      } catch (err) {
        setError((err as Error).message);
      } finally {
        setLoading(false);
      }
    };
    run();
  }, []);

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center text-slate-300">
        <Loader2 className="mr-2 h-5 w-5 animate-spin" />
        Loading discipline layer...
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex min-h-screen items-center justify-center text-red-300">
        {error}
      </div>
    );
  }

  return (
    <div className="mx-auto flex min-h-screen max-w-6xl flex-col gap-6 px-6 py-10">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-xs text-slate-500 uppercase tracking-[0.2em]">Phase 4 · Behavioral Layer</p>
          <h1 className="text-3xl font-semibold text-white">Discipline & Dark UX</h1>
          <p className="text-slate-400">
            Loss aversion, compounding progress, attendance pressure, and unbreakable focus—all in one dashboard.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <EnergyCore lastActivity={streak.last_activity} currentStreak={streak.current_streak ?? 0} />
        <AttendanceWidget
          total={attendance.total_days ?? 0}
          attended={attendance.attended_days ?? 0}
        />
      </div>

      <AttendanceLogger />

      <ChartPanel hours={hours} />

      <AcademicCalendar />

      <FocusMode />
    </div>
  );
}

