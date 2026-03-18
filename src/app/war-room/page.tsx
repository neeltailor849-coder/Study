"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";

export default function WarRoom() {
  const router = useRouter();
  const [week, setWeek] = useState<number | null>(null);
  const [attendance, setAttendance] = useState<string>("");
  const [physNotes, setPhysNotes] = useState<string[]>([]);
  const [inputs, setInputs] = useState({ attendance: "", counter: "", t1: "", t2: "", t3: "" });
  const [unsealing, setUnsealing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [schedule, setSchedule] = useState(
    ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((d) => ({
      day_name: d,
      status: "Self-Study",
      tuition_start: "14:30",
      tuition_end: "15:30",
    }))
  );

  useEffect(() => {
    const run = async () => {
      try {
        const ws = await fetch("/api/war-state").then((r) => r.json());
        setWeek(ws.week);
        const att = await fetch("/api/attendance").then((r) => r.json());
        setAttendance(att.percent ? `${att.percent}%` : "N/A");
        const phys = await fetch("/api/inventory-notes?subject=Physics")
          .then((r) => r.json())
          .catch(() => ({ notes: [] }));
        setPhysNotes(phys.notes?.map((n: any) => n.text_content || n.topic).slice(0, 3) || []);

        const sched = await fetch("/api/weekly-schedule").then((r) => r.json());
        if (sched.schedule) setSchedule(sched.schedule);
      } catch (err) {
        setError((err as Error).message);
      }
    };
    run();
  }, []);

  const allFilled =
    inputs.attendance.trim() &&
    inputs.counter.trim() &&
    inputs.t1.trim() &&
    inputs.t2.trim() &&
    inputs.t3.trim();

  const submit = async () => {
    setUnsealing(true);
    await fetch("/api/weekly-schedule", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ schedule }),
    }).catch(() => {});
    await fetch("/api/war-complete", { method: "POST" }).catch(() => {});
    setTimeout(() => {
      router.push("/");
    }, 2000);
  };

  return (
    <div className="min-h-screen bg-black text-white relative overflow-hidden">
      <div className="absolute inset-0 pointer-events-none">
        <div className="animate-[pulse_6s_infinite] opacity-20 bg-[radial-gradient(circle_at_center,rgba(255,0,0,0.2),transparent_45%)] w-full h-full" />
      </div>
      <div className="relative mx-auto max-w-4xl px-6 py-10 space-y-6">
        <header className="space-y-1">
          <p className="text-xs text-red-400 uppercase tracking-[0.3em]">
            MISSION BRIEFING: WEEK {week ?? "--"} STRATEGY
          </p>
          <h1 className="text-3xl font-semibold">Sunday War Room</h1>
          <p className="text-slate-400 text-sm">
            Complete the sync to unlock study vaults.
          </p>
        </header>

        <div className="glass p-5 space-y-4 border border-red-500/30">
          <section>
            <p className="text-sm font-semibold text-red-300">System Check 1 · Attendance</p>
            <p className="text-xs text-slate-400 mb-2">Current: {attendance}</p>
            <textarea
              value={inputs.attendance}
              onChange={(e) => setInputs((p) => ({ ...p, attendance: e.target.value }))}
              className="w-full rounded-md border border-white/10 bg-black/60 px-3 py-2 text-sm text-white outline-none"
              placeholder="Strategic adjustment for attendance?"
            />
          </section>

          <section>
            <p className="text-sm font-semibold text-red-300">System Check 2 · Physics Graveyard</p>
            <ul className="list-disc pl-4 text-xs text-slate-300 mb-2">
              {physNotes.length ? physNotes.map((n, i) => <li key={i}>{n}</li>) : <li>No physics notes found.</li>}
            </ul>
            <textarea
              value={inputs.counter}
              onChange={(e) => setInputs((p) => ({ ...p, counter: e.target.value }))}
              className="w-full rounded-md border border-white/10 bg-black/60 px-3 py-2 text-sm text-white outline-none"
              placeholder="Counter-measure for these errors?"
            />
          </section>

          <section>
            <p className="text-sm font-semibold text-red-300">System Check 3 · Weekly Targets</p>
            <div className="grid gap-2 md:grid-cols-3">
              {["t1", "t2", "t3"].map((k, idx) => (
                <input
                  key={k}
                  value={(inputs as any)[k]}
                  onChange={(e) => setInputs((p) => ({ ...p, [k]: e.target.value }))}
                  className="w-full rounded-md border border-white/10 bg-black/60 px-3 py-2 text-sm text-white outline-none"
                  placeholder={`Non-Negotiable Target ${idx + 1}`}
                />
              ))}
            </div>
          </section>

          <section>
            <p className="text-sm font-semibold text-red-300 mb-2">Weekly Deployment</p>
            <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
              {schedule.map((day, idx) => (
                <div key={day.day_name} className="rounded-md border border-white/10 bg-black/40 p-3 space-y-2">
                  <div className="flex items-center justify-between text-sm text-slate-300">
                    <span>{day.day_name}</span>
                    <select
                      value={day.status}
                      onChange={(e) => {
                        const copy = [...schedule];
                        copy[idx] = { ...copy[idx], status: e.target.value };
                        setSchedule(copy);
                      }}
                      className="rounded-md bg-white/5 px-2 py-1 text-xs text-white border border-white/10"
                    >
                      <option>Physics Tuition</option>
                      <option>Bio Tuition</option>
                      <option>Self-Study</option>
                    </select>
                  </div>
                  {day.status.includes("Tuition") && (
                    <div className="grid grid-cols-2 gap-2 text-xs text-slate-400">
                      <label className="space-y-1">
                        <span>Start</span>
                        <input
                          type="time"
                          value={day.tuition_start || ""}
                          onChange={(e) => {
                            const copy = [...schedule];
                            copy[idx] = { ...copy[idx], tuition_start: e.target.value };
                            setSchedule(copy);
                          }}
                          className="w-full rounded-md bg-black/60 border border-white/10 px-2 py-1 text-white"
                        />
                      </label>
                      <label className="space-y-1">
                        <span>End</span>
                        <input
                          type="time"
                          value={day.tuition_end || ""}
                          onChange={(e) => {
                            const copy = [...schedule];
                            copy[idx] = { ...copy[idx], tuition_end: e.target.value };
                            setSchedule(copy);
                          }}
                          className="w-full rounded-md bg-black/60 border border-white/10 px-2 py-1 text-white"
                        />
                      </label>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </section>

          {error && <p className="text-xs text-red-300">{error}</p>}

          <div className="pt-2">
            <button
              disabled={!allFilled || unsealing}
              onClick={submit}
              className="w-full rounded-md bg-red-600 text-black font-semibold py-3 text-sm disabled:opacity-50 transition duration-1000 hover:shadow-[0_0_30px_rgba(255,0,0,0.6)]"
            >
              {unsealing ? (
                <span className="flex items-center justify-center gap-2">
                  <Loader2 className="h-4 w-4 animate-spin" /> Powering On...
                </span>
              ) : (
                "UNSEAL VAULTS"
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

