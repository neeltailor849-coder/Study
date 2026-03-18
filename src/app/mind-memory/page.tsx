"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Loader2, Sparkles, Wind, Gauge, Waves } from "lucide-react";

const debounce = (fn: (...args: any[]) => void, ms: number) => {
  let t: NodeJS.Timeout;
  return (...args: any[]) => {
    clearTimeout(t);
    t = setTimeout(() => fn(...args), ms);
  };
};

export default function MindMemory() {
  const [recall, setRecall] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [sleepHours, setSleepHours] = useState(7);
  const [energy, setEnergy] = useState(6);
  const [mood, setMood] = useState<"Stressed" | "Chill" | "Motivated" | "Burned Out">("Chill");
  const [syncText, setSyncText] = useState("");
  const [syncLoading, setSyncLoading] = useState(false);
  const [syncError, setSyncError] = useState<string | null>(null);

  const [beatsPlaying, setBeatsPlaying] = useState(false);
  const [nsdrMode, setNsdrMode] = useState(false);
  const [nsdrStepIndex, setNsdrStepIndex] = useState(0);
  const nsdrIframeRef = useRef<HTMLIFrameElement | null>(null);
  const beatsIframeRef = useRef<HTMLIFrameElement | null>(null);

  const nsdrSteps = [
    "Step 1: Close your eyes and breathe naturally.",
    "Step 2: Relax your jaw and drop your shoulders.",
    "Step 3: Shift your focus to your toes, then slowly scan upward.",
    "Step 4: Let thoughts pass; stay with the breath rhythm.",
  ];

  const breatheRef = useRef<HTMLDivElement | null>(null);

  const fetchRecall = useMemo(
    () =>
      debounce(async () => {
        setLoading(true);
        setError(null);
        setRecall("");
        try {
          const res = await fetch("/api/recall", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ topic: "latest inventory notes" }),
          });
          if (!res.ok || !res.body) {
            const data = await res.json().catch(() => ({}));
            throw new Error(data.error || "Recall request failed");
          }
          const reader = res.body.getReader();
          const decoder = new TextDecoder();
          while (true) {
            const { done, value } = await reader.read();
            if (done) break;
            const chunk = decoder.decode(value, { stream: true });
            setRecall((prev) => prev + chunk);
          }
        } catch (err) {
          setError((err as Error).message);
        } finally {
          setLoading(false);
        }
      }, 300),
    []
  );

  useEffect(() => {
    fetchRecall();
  }, [fetchRecall]);

  const submitDailySync = async () => {
    setSyncLoading(true);
    setSyncError(null);
    setSyncText("");
    try {
      const res = await fetch("/api/daily-sync", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sleep: sleepHours, energy, mood }),
      });
      if (!res.ok || !res.body) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error || "Daily Sync failed");
      }
      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        const chunk = decoder.decode(value, { stream: true });
        setSyncText((prev) => prev + chunk);
      }
    } catch (err) {
      setSyncError((err as Error).message);
    } finally {
      setSyncLoading(false);
    }
  };

  useEffect(() => {
    submitDailySync();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!nsdrMode) return;
    const id = setInterval(() => {
      setNsdrStepIndex((i) => (i + 1) % nsdrSteps.length);
    }, 10000);
    return () => clearInterval(id);
  }, [nsdrMode, nsdrSteps.length]);

  const toggleBeats = () => {
    if (nsdrMode) return;
    setBeatsPlaying((p) => !p);
    const iframe = beatsIframeRef.current;
    if (iframe && iframe.contentWindow) {
      iframe.contentWindow.postMessage(
        JSON.stringify({ event: "command", func: beatsPlaying ? "pauseVideo" : "playVideo" }),
        "*"
      );
    }
  };

  const startNsdr = () => {
    setBeatsPlaying(false);
    setNsdrMode(true);
    const iframe = nsdrIframeRef.current;
    if (iframe && iframe.contentWindow) {
      iframe.contentWindow.postMessage(
        JSON.stringify({ event: "command", func: "playVideo" }),
        "*"
      );
    }
  };

  const exitNsdr = () => {
    setNsdrMode(false);
    const iframe = nsdrIframeRef.current;
    if (iframe && iframe.contentWindow) {
      iframe.contentWindow.postMessage(
        JSON.stringify({ event: "command", func: "pauseVideo" }),
        "*"
      );
    }
  };

  return (
    <div className="min-h-screen bg-[#0a0a0a] text-white">
      <div className="mx-auto flex max-w-6xl flex-col gap-6 px-6 py-10">
        <header className="space-y-2">
          <p className="text-xs text-slate-500 uppercase tracking-[0.18em]">Mind & Memory Zone</p>
          <h1 className="text-3xl font-semibold">Cognitive Optimization Suite</h1>
          <p className="text-slate-400">
            Peak performance windows, active recall gym with AI-generated Feynman drills, and a Zen Room to reset.
          </p>
        </header>

        {/* Module 1: Dynamic AI Daily Sync */}
        <section className="glass p-5">
          <div className="flex items-center gap-3 mb-3">
            <Gauge className="h-5 w-5 text-[var(--primary)]" />
            <div>
              <p className="text-xs text-slate-500">Module 1</p>
              <h2 className="text-xl font-semibold">Dynamic AI Daily Sync</h2>
              <p className="text-slate-400 text-sm">
                Enter today’s state; Groq streams a personalized duration & intensity for the 4–6 PM block.
              </p>
            </div>
          </div>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            <div className="space-y-2">
              <p className="text-xs text-slate-400">Sleep (hours)</p>
              <input
                type="range"
                min={3}
                max={10}
                value={sleepHours}
                onChange={(e) => setSleepHours(Number(e.target.value))}
                className="w-full accent-[var(--primary)]"
              />
              <p className="text-sm text-slate-300">{sleepHours}h</p>
            </div>
            <div className="space-y-2">
              <p className="text-xs text-slate-400">Energy (1-10)</p>
              <input
                type="range"
                min={1}
                max={10}
                value={energy}
                onChange={(e) => setEnergy(Number(e.target.value))}
                className="w-full accent-[var(--primary)]"
              />
              <p className="text-sm text-slate-300">{energy}/10</p>
            </div>
            <div className="space-y-2">
              <p className="text-xs text-slate-400">Mood</p>
              <div className="grid grid-cols-2 gap-2">
                {["Stressed", "Chill", "Motivated", "Burned Out"].map((m) => (
                  <button
                    key={m}
                    onClick={() => setMood(m as any)}
                    className={`rounded-md border border-white/10 px-3 py-2 text-sm transition ${
                      mood === m ? "bg-white/10 text-white" : "bg-black/30 text-slate-300"
                    }`}
                  >
                    {m}
                  </button>
                ))}
              </div>
            </div>
          </div>
          <div className="mt-4 flex gap-3">
            <button
              onClick={submitDailySync}
              disabled={syncLoading}
              className="btn btn-primary px-4 py-2 text-sm disabled:opacity-60"
            >
              {syncLoading ? (
                <span className="flex items-center gap-2">
                  <Loader2 className="h-4 w-4 animate-spin" /> Syncing...
                </span>
              ) : (
                "Sync Today"
              )}
            </button>
          </div>
          <div
            className={`mt-4 rounded-lg border border-white/10 bg-black/40 p-4 min-h-[140px] text-sm leading-6 ${
              energy <= 3
                ? "text-[#ff9999]"
                : energy <= 6
                  ? "text-[var(--primary)]"
                  : "text-[#9bd4ff]"
            }`}
          >
            {syncError && <p className="text-[#ff7a7a]">{syncError}</p>}
            {!syncError && (
              <pre className="whitespace-pre-wrap font-sans">
                {syncText || (syncLoading ? "Streaming plan..." : "Ready. Tap Sync Today.")}
              </pre>
            )}
          </div>
        </section>

        {/* Module 2: Active Recall Gym */}
        <section className="glass p-5">
          <div className="flex items-center gap-3 mb-3">
            <Sparkles className="h-5 w-5 text-[var(--primary)]" />
            <div>
              <p className="text-xs text-slate-500">Module 2</p>
              <h2 className="text-xl font-semibold">Active Recall Gym</h2>
              <p className="text-slate-400 text-sm">
                Feynman challenges + mnemonic games generated from your latest inventory notes. Streams in instantly.
              </p>
            </div>
          </div>
          <div className="rounded-xl border border-white/10 bg-black/40 p-4 min-h-[220px]">
            {loading && (
              <div className="flex items-center gap-2 text-slate-400 text-sm">
                <Loader2 className="h-4 w-4 animate-spin" /> Fetching recall drills…
              </div>
            )}
            {error && <p className="text-xs text-[#ff7a7a]">{error}</p>}
            {!loading && !error && (
              <pre className="whitespace-pre-wrap text-sm leading-6 text-slate-200">{recall}</pre>
            )}
          </div>
          <div className="mt-3 flex gap-2">
            <button
              onClick={() => fetchRecall()}
              className="btn btn-primary px-4 py-2 text-sm"
              disabled={loading}
            >
              Regenerate
            </button>
          </div>
        </section>

        {/* Module 3: Zen Room */}
        <section className="glass p-5 border border-purple-400/20 shadow-[0_0_30px_rgba(124,58,237,0.25)]">
          <div className="flex items-center gap-3 mb-3">
            <Wind className="h-5 w-5 text-purple-300" />
            <div>
              <p className="text-xs text-slate-500">Module 3</p>
              <h2 className="text-xl font-semibold text-white">Zen Room</h2>
              <p className="text-slate-400 text-sm">Box breathing 4-7-8 with soft purple glow; focus & NSDR audio controls.</p>
            </div>
          </div>
          <div className={`transition-all duration-1000 ${nsdrMode ? "opacity-20 pointer-events-none" : "opacity-100"}`}>
            <div className="flex flex-col gap-6 md:flex-row md:items-center">
              <div className="flex-1 flex justify-center">
                <div className="relative h-48 w-48">
                  <div className="absolute inset-0 rounded-full bg-purple-500/15 blur-2xl" />
                  <div className="breathing-circle" />
                </div>
              </div>
              <div className="flex-1 space-y-3">
                <p className="text-sm text-slate-300">
                  Inhale 4s → Hold 7s → Exhale 8s. Stay with the pulse until the mind settles.
                </p>
                <div className="flex gap-3 flex-wrap">
                  <button
                    onClick={toggleBeats}
                    className="btn px-4 py-2 text-sm min-h-[48px] bg-white/10 text-slate-200 hover:shadow-[0_10px_30px_rgba(124,58,237,0.35)] flex items-center gap-2"
                  >
                    {beatsPlaying ? (
                      <>
                        <span className="eq-bars">
                          <span />
                          <span />
                          <span />
                        </span>
                        ⏸ Pause Beats
                      </>
                    ) : (
                      "Focus Beats ▶"
                    )}
                  </button>
                  <button
                    onClick={startNsdr}
                    className="btn px-4 py-2 text-sm min-h-[48px] bg-white/10 text-slate-200 hover:shadow-[0_10px_30px_rgba(124,58,237,0.35)]"
                  >
                    NSDR / Deep Rest ▶
                  </button>
                </div>
              </div>
            </div>
          </div>

          {nsdrMode && (
            <div className="mt-6 transition-all duration-1000">
              <div className="flex flex-col items-center gap-4 text-center">
                <p className="text-lg font-semibold text-purple-200">Guided Protocol</p>
                <div className="rounded-xl border border-purple-400/30 bg-black/60 px-6 py-4 shadow-[0_0_30px_rgba(124,58,237,0.35)] transition-all duration-1000">
                  <p className="text-slate-200 text-sm min-h-[48px] flex items-center justify-center">
                    {nsdrSteps[nsdrStepIndex]}
                  </p>
                </div>
                <button
                  onClick={exitNsdr}
                  className="btn px-4 py-2 text-sm min-h-[48px] bg-[#ff5555] text-black hover:shadow-[0_10px_30px_rgba(255,85,85,0.35)]"
                >
                  Exit Protocol
                </button>
              </div>
            </div>
          )}

          {/* Hidden iframes for audio */}
          <div className="hidden">
            <iframe
              ref={beatsIframeRef}
              src="https://www.youtube.com/embed/jfKfPfyJRdk?enablejsapi=1&controls=0"
              allow="autoplay"
            />
            <iframe
              ref={nsdrIframeRef}
              src="https://www.youtube.com/embed/AKGrmY8OSHM?enablejsapi=1&controls=0"
              allow="autoplay"
            />
          </div>
        </section>
      </div>
    </div>
  );
}

