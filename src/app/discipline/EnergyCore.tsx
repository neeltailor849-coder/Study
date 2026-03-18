"use client";

import { useEffect, useMemo, useState } from "react";

type Props = {
  lastActivity?: string;
  currentStreak?: number;
};

export function EnergyCore({ lastActivity, currentStreak = 0 }: Props) {
  const [now, setNow] = useState<Date>(new Date());

  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 1000 * 15);
    return () => clearInterval(id);
  }, []);

  const percent = useMemo(() => {
    if (!lastActivity) return 0;
    const last = new Date(lastActivity).getTime();
    const elapsedMs = now.getTime() - last;
    const pct = Math.max(0, 100 - (elapsedMs / (24 * 60 * 60 * 1000)) * 100);
    return Math.min(100, pct);
  }, [lastActivity, now]);

  const critical = percent < 20;

  return (
    <div className={`glass p-5 ${critical ? "ring-2 ring-[#ff3333]/80" : ""}`}>
      <div className="flex items-center justify-between">
        <div>
          <p className="text-xs text-slate-500">Loss Aversion</p>
          <h3 className="text-lg font-semibold text-white">Energy Core</h3>
        </div>
        <div className="text-right">
          <p className="text-xs text-slate-400">Streak</p>
          <p className="text-xl font-semibold text-white">{currentStreak} days</p>
        </div>
      </div>
      <div className="mt-4 h-24 w-full overflow-hidden rounded-[14px] border border-white/10 bg-black/50 relative">
        <div
          className="absolute inset-y-0 left-0 transition-[width] duration-500"
          style={{
            width: `${percent}%`,
            background:
              "linear-gradient(90deg, #ff3333 0%, #ff4d4d 30%, #0a84ff 100%)",
            boxShadow: critical ? "0 0 24px rgba(255,51,51,0.55)" : "0 0 16px rgba(10,132,255,0.35)",
          }}
        />
        {critical && (
          <div className="absolute inset-0 animate-pulse-red bg-transparent" aria-hidden />
        )}
      </div>
      <p className={`mt-3 text-sm ${critical ? "text-[#ff7a7a]" : "text-slate-400"}`}>
        {critical
          ? "Energy Core critical: log a study action before 24h or your accumulated XP will burn."
          : "Stay active daily to keep the Core charged and protect your XP stash."}
      </p>
    </div>
  );
}

