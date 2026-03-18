"use client";

import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis, Legend } from "recharts";

type HoursPoint = { date: string; hours: number };

export function ChartPanel({ hours }: { hours: HoursPoint[] }) {
  // Build projected trajectory with mild compounding (5% daily) based on first day
  const projected = hours.map((h, idx) => {
    const base = hours[0]?.hours ?? 2;
    return {
      date: h.date,
      projected: Math.round(base * Math.pow(1.05, idx) * 100) / 100,
    };
  });

  const merged = hours.map((h, i) => ({
    date: h.date.slice(5),
    actual: h.hours,
    projected: projected[i]?.projected ?? h.hours,
  }));

  return (
    <div className="glass p-5 space-y-3">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-xs text-slate-500">Compound Progress</p>
          <h3 className="text-lg font-semibold text-white">Study Hours vs Trajectory</h3>
        </div>
      </div>
      <div className="h-64">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={merged}>
            <defs>
              <linearGradient id="actualFill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#0a84ff" stopOpacity={0.7} />
                <stop offset="95%" stopColor="#0a84ff" stopOpacity={0.05} />
              </linearGradient>
              <linearGradient id="projFill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#f97316" stopOpacity={0.5} />
                <stop offset="95%" stopColor="#f97316" stopOpacity={0.03} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" />
            <XAxis dataKey="date" stroke="#8b9bb7" />
            <YAxis stroke="#8b9bb7" />
            <Tooltip
              contentStyle={{ background: "#0f1115", border: "1px solid rgba(255,255,255,0.08)" }}
              labelStyle={{ color: "#cdd7ec" }}
            />
            <Legend />
            <Area type="monotone" dataKey="projected" stroke="#f97316" fill="url(#projFill)" name="Projected" />
            <Area type="monotone" dataKey="actual" stroke="#0a84ff" fill="url(#actualFill)" name="Actual" />
          </AreaChart>
        </ResponsiveContainer>
      </div>
      <p className="text-xs text-slate-400">
        Missing a day drags the trajectory curve down—keep daily hours consistent to protect compounding progress.
      </p>
    </div>
  );
}

