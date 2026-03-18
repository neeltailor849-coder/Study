"use client";

type Props = { total: number; attended: number };

export function AttendanceWidget({ total, attended }: Props) {
  const pct = total > 0 ? Math.round((attended / total) * 1000) / 10 : 0;
  const critical = pct < 80;
  const warning = pct < 75;

  return (
    <div className={`glass p-5 ${critical ? "ring-2 ring-[#ff3333]/70" : ""}`}>
      <div className="flex items-center justify-between">
        <div>
          <p className="text-xs text-slate-500">Attendance (CBSE 75% rule)</p>
          <h3 className="text-lg font-semibold text-white">Harsh Attendance</h3>
        </div>
        <div className="text-right">
          <p className="text-2xl font-semibold text-white">{pct}%</p>
          <p className="text-xs text-slate-500">
            {attended}/{total} days
          </p>
        </div>
      </div>
      <div className="mt-3 h-3 w-full rounded-full bg-white/5">
        <div
          className="h-full rounded-full transition-all duration-500"
          style={{
            width: `${Math.min(100, pct)}%`,
            background: warning ? "#ff3333" : "#0a84ff",
            boxShadow: warning ? "0 0 18px rgba(255,51,51,0.6)" : "0 0 12px rgba(10,132,255,0.35)",
          }}
        />
      </div>
      <p className={`mt-3 text-sm ${warning ? "text-[#ff7a7a]" : "text-slate-400"}`}>
        {warning
          ? "Danger zone: below 80% is a demerit; 75% is mandatory. Attend or risk disqualification."
          : "Keep attendance above 80% to stay safe."}
      </p>
    </div>
  );
}

