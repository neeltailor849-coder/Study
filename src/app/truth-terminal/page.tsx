"use client";

import { useEffect, useState } from "react";
import { Loader2 } from "lucide-react";

export default function TruthTerminal() {
  const [text, setText] = useState("");
  const [accent, setAccent] = useState<string>("#0a84ff");
  const [status, setStatus] = useState<"success" | "failure" | "neutral">("neutral");
  const [xp, setXp] = useState<number>(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const run = async () => {
      try {
        setLoading(true);
        setText("");
        const res = await fetch("/api/truth-terminal");
        if (!res.ok || !res.body) {
          const data = await res.json().catch(() => ({}));
          throw new Error(data.error || "Truth Terminal failed");
        }
        const headers = res.headers;
        const s = (headers.get("X-Truth-Status") as any) || "neutral";
        const a = headers.get("X-Truth-Accent") || "#0a84ff";
        const xps = Number(headers.get("X-Truth-XP") || "0");
        setStatus(s);
        setAccent(a);
        setXp(xps);

        const reader = res.body.getReader();
        const decoder = new TextDecoder();
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          const chunk = decoder.decode(value, { stream: true });
          setText((prev) => prev + chunk);
        }
      } catch (err) {
        setError((err as Error).message);
      } finally {
        setLoading(false);
      }
    };
    run();

    const handler = (e: any) => {
      if (e.detail) {
        setStatus("success");
        setAccent("#55FF55");
        setText(e.detail);
        setLoading(false);
        setError(null);
      } else {
        run();
      }
    };
    window.addEventListener("truth-refresh", handler as any);
    return () => window.removeEventListener("truth-refresh", handler as any);
  }, []);

  const glow =
    status === "success"
      ? "shadow-[0_0_25px_rgba(85,255,85,0.5)] border-[#55FF55]/60"
      : status === "failure"
        ? "shadow-[0_0_25px_rgba(255,0,0,0.5)] border-[#FF0000]/60"
        : "shadow-[0_0_25px_rgba(10,132,255,0.35)] border-[var(--primary)]/40";

  const badge =
    status === "success"
      ? "bg-[#55FF55]/20 text-[#55FF55]"
      : status === "failure"
        ? "bg-[#FF0000]/20 text-[#FF7A7A]"
        : "bg-white/10 text-slate-300";

  return (
    <div className="min-h-screen bg-[#0a0a0a] text-white flex items-center justify-center px-4 py-10">
      <div className={`glass max-w-3xl w-full p-6 border ${glow}`}>
        <div className="flex items-center justify-between mb-4">
          <div>
            <p className="text-xs text-slate-500 uppercase tracking-[0.2em]">Truth Terminal</p>
            <h1 className="text-2xl font-semibold">Accountability Zone</h1>
          </div>
          <span className={`px-3 py-1 text-xs rounded-full ${badge}`}>
            {status === "success" ? "UNIT ACTIVE" : status === "failure" ? "CORE CRITICAL" : "STANDBY"}
          </span>
        </div>
        <p className="text-xs text-slate-400 mb-3">Today&apos;s XP: {xp}</p>

        <div
          className="min-h-[180px] rounded-md border border-white/10 bg-black/50 px-4 py-3 text-sm leading-7 font-mono"
          style={{ boxShadow: `0 0 18px ${accent}30`, color: accent }}
        >
          {loading && (
            <span className="flex items-center gap-2 text-slate-300">
              <Loader2 className="h-4 w-4 animate-spin" /> Initializing...
            </span>
          )}
          {error && <span className="text-[#ff7a7a]">{error}</span>}
          {!loading && !error && <span className="whitespace-pre-wrap">{text}</span>}
        </div>
      </div>
    </div>
  );
}

