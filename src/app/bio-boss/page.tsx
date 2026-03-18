"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Loader2, Sparkles, Sword } from "lucide-react";
import { useRouter } from "next/navigation";
import { checkWarRoom } from "@/lib/warGuard";

const playlists = [
  {
    title: "Human Reproduction (Tulika Mam)",
    url: "https://www.youtube.com/embed/PuQgqqfOIjg?rel=0&modestbranding=1",
  },
];

const debounce = (fn: (...args: any[]) => void, ms: number) => {
  let t: NodeJS.Timeout;
  return (...args: any[]) => {
    clearTimeout(t);
    t = setTimeout(() => fn(...args), ms);
  };
};

export default function BioBoss() {
  const router = useRouter();
  const [currentUrl, setCurrentUrl] = useState(playlists[0].url);
  const [note, setNote] = useState("");
  const [status, setStatus] = useState<"idle" | "saving" | "saved">("idle");
  const [pyq, setPyq] = useState("");
  const [pyqLoading, setPyqLoading] = useState(false);
  const [pyqError, setPyqError] = useState<string | null>(null);
  const [timer, setTimer] = useState(0);
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  const debouncedSave = useMemo(
    () =>
      debounce(async (content: string) => {
        try {
          setStatus("saving");
          const res = await fetch("/api/inventory-notes", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              subject: "Biology",
              topic: "Bio Boss Vault",
              text_content: content,
            }),
          });
          const data = await res.json();
          if (data.demo) localStorage.setItem("bio-boss-note", content);
          setStatus("saved");
        } catch (err) {
          console.error("Save error", err);
          setStatus("idle");
        }
      }, 3000),
    []
  );

  useEffect(() => {
    checkWarRoom(router);
  }, [router]);

  useEffect(() => {
    const stored = localStorage.getItem("bio-boss-note");
    if (stored) {
      setNote(stored);
      setStatus("saved");
    }
  }, []);

  const handleNote = (val: string) => {
    setStatus("idle");
    setNote(val);
    debouncedSave(val);
  };

  const startTimer = () => {
    if (timerRef.current) clearInterval(timerRef.current);
    setTimer(15 * 60);
    timerRef.current = setInterval(() => {
      setTimer((t) => {
        if (t <= 1) {
          clearInterval(timerRef.current!);
          return 0;
        }
        return t - 1;
      });
    }, 1000);
  };

  const summonPyq = async () => {
    setPyq("");
    setPyqError(null);
    setPyqLoading(true);
    startTimer();
    try {
      const res = await fetch("/api/pyq-boss", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ chapter: playlists[0].title }),
      });
      if (!res.ok || !res.body) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error || "PYQ summon failed");
      }
      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        const chunk = decoder.decode(value, { stream: true });
        setPyq((prev) => prev + chunk);
      }
    } catch (err) {
      setPyqError((err as Error).message);
    } finally {
      setPyqLoading(false);
    }
  };

  const timerDisplay = `${Math.floor(timer / 60)
    .toString()
    .padStart(2, "0")}:${(timer % 60).toString().padStart(2, "0")}`;

  return (
    <div className="min-h-screen bg-[#0a0a0a] text-white flex">
      {/* Sidebar */}
      <aside className="w-[250px] glass p-4 space-y-3">
        <h2 className="text-sm font-semibold text-slate-200">CBSE Bio Playlists</h2>
        <div className="space-y-2">
          {playlists.map((p) => (
            <button
              key={p.title}
              onClick={() => setCurrentUrl(p.url)}
              className={`w-full text-left rounded-md border border-white/10 px-3 py-2 text-sm transition ${
                currentUrl === p.url
                  ? "bg-[var(--primary)]/15 text-[var(--primary)] shadow-[0_0_12px_rgba(10,132,255,0.35)]"
                  : "bg-white/5 text-slate-200 hover:bg-white/10"
              }`}
            >
              {p.title}
            </button>
          ))}
        </div>
      </aside>

      <main className="flex-1 flex flex-col gap-4 p-4">
        {/* Player */}
        <div className="glass p-3">
          <div className="h-[240px] sm:h-[360px] lg:h-[420px] w-full overflow-hidden rounded-xl bg-black shadow-[0_16px_50px_rgba(0,0,0,0.6)]">
            <iframe
              className="h-full w-full border-0"
              src={currentUrl}
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
              title="Bio Boss Player"
            />
          </div>
        </div>

        {/* Bottom split */}
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          <div className="glass p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-slate-500">Notes</p>
                <h3 className="text-lg font-semibold text-white">Autosaving Markdown</h3>
              </div>
              <div
                className={`text-xs px-3 py-1 rounded-full ${
                  status === "saved"
                    ? "bg-green-500/20 text-green-300"
                    : status === "saving"
                      ? "bg-blue-500/20 text-blue-200"
                      : "bg-white/5 text-slate-400"
                }`}
              >
                {status === "saving" ? "Saving..." : status === "saved" ? "Saved" : "Typing..."}
              </div>
            </div>
              <textarea
                value={note}
                onChange={(e) => handleNote(e.target.value)}
                className="mt-3 h-[220px] sm:h-[260px] w-full resize-none rounded-md border border-white/10 bg-black/40 px-4 py-3 text-sm leading-7 text-slate-100 outline-none focus:border-[var(--primary)]/50"
                placeholder="Type markdown notes..."
              />
          </div>

          <div
            className={`glass p-4 border ${
              pyqLoading ? "border-[#ff5555]/60 animate-pulse" : "border-white/10"
            }`}
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-slate-500">PYQ Boss Fight Arena</p>
                <h3 className="text-lg font-semibold text-white">15-minute challenge</h3>
              </div>
              <div className="text-sm text-slate-300">Timer: {timerDisplay}</div>
            </div>
            <button
              onClick={summonPyq}
              disabled={pyqLoading}
              className="mt-3 btn px-4 py-2 text-sm bg-[#ff5555] text-black hover:shadow-[0_12px_30px_rgba(255,85,85,0.45)] disabled:opacity-60 inline-flex items-center gap-2"
            >
              {pyqLoading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" /> Summoning...
                </>
              ) : (
                <>
                  <Sword className="h-4 w-4" /> Summon CBSE PYQs
                </>
              )}
            </button>

            <div className="mt-4 rounded-lg border border-white/10 bg-black/40 p-3 min-h-[160px] text-sm leading-6 text-slate-200 whitespace-pre-wrap">
              {pyqError && <p className="text-[#ff7a7a]">{pyqError}</p>}
              {!pyqError && (pyq || (pyqLoading ? "Streaming questions..." : "Click summon to begin."))}
            </div>

            <div className="mt-3">
              <p className="text-xs text-slate-400 mb-1">Your answers:</p>
              <textarea
                className="w-full h-24 rounded-md border border-white/10 bg-black/40 px-3 py-2 text-sm text-slate-100 outline-none focus:border-[var(--primary)]/50"
                placeholder="Type answers before time runs out..."
              />
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

