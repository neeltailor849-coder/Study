"use client";

import { useEffect, useMemo, useRef, useState } from "react";

const debounce = (fn: (...args: any[]) => void, ms: number) => {
  let t: NodeJS.Timeout;
  return (...args: any[]) => {
    clearTimeout(t);
    t = setTimeout(() => fn(...args), ms);
  };
};

const appendParams = (url: string) => {
  if (!url) return "";
  try {
    const u = new URL(url);
    if (u.hostname.includes("youtube.com") || u.hostname.includes("youtu.be")) {
      if (u.hostname.includes("youtu.be")) {
        const id = u.pathname.replace("/", "");
        u.hostname = "www.youtube.com";
        u.pathname = "/embed/" + id;
      }
      if (!u.pathname.startsWith("/embed/")) {
        const id = u.searchParams.get("v");
        if (id) {
          u.pathname = "/embed/" + id;
        }
      }
      u.searchParams.set("rel", "0");
      u.searchParams.set("modestbranding", "1");
    }
    return u.toString();
  } catch {
    return url;
  }
};

export default function BioVault() {
  const [url, setUrl] = useState("");
  const [embed, setEmbed] = useState("");
  const [note, setNote] = useState("");
  const [status, setStatus] = useState<"idle" | "typing" | "saving" | "saved">("idle");
  const [demoMode, setDemoMode] = useState(false);
  const saveRef = useRef<(content: string) => void>();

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
              topic: "BioVault",
              text_content: content,
            }),
          });
          if (!res.ok) throw new Error("Save failed");
          const data = await res.json();
          if (data.demo) {
            setDemoMode(true);
            localStorage.setItem("biovault-note", content);
          }
          setStatus("saved");
        } catch (err) {
          console.error("Save error", err);
          setStatus("idle");
        }
      }, 3000),
    []
  );

  useEffect(() => {
    saveRef.current = debouncedSave;
  }, [debouncedSave]);

  useEffect(() => {
    const stored = localStorage.getItem("biovault-note");
    if (stored) {
      setNote(stored);
      setStatus("saved");
    }
  }, []);

  const handleInput = (val: string) => {
    setStatus("typing");
    setNote(val);
    if (saveRef.current) saveRef.current(val);
  };

  return (
    <div className="min-h-screen bg-[#0a0a0a] text-white">
      <div className="mx-auto flex max-w-6xl flex-col gap-6 px-6 py-8">
        <header className="space-y-1">
          <p className="text-xs text-slate-500 uppercase tracking-[0.2em]">Zone 2 · Distraction-Free Bio Vault</p>
          <h1 className="text-3xl font-semibold">Cinematic Bio Lectures + Deep-Work Notes</h1>
          <p className="text-slate-400">Paste a YouTube link, watch without clutter, and take markdown notes that auto-save.</p>
        </header>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          {/* Top half player (spans full width on mobile, left on desktop) */}
          <div className="glass p-4 lg:col-span-2">
            <div className="flex gap-3">
              <input
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                placeholder="Paste YouTube URL..."
                className="flex-1 rounded-md border border-white/10 bg-white/5 px-4 py-3 text-sm text-white outline-none focus:border-[var(--primary)]/60"
              />
              <button
                onClick={() => setEmbed(appendParams(url))}
                className="btn btn-primary px-4 py-2 text-sm"
              >
                Load
              </button>
            </div>
            {embed && (
              <div className="mt-4 h-[420px] w-full overflow-hidden rounded-xl bg-black shadow-[0_16px_50px_rgba(0,0,0,0.6)]">
                <iframe
                  className="h-full w-full border-0"
                  src={embed}
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                  title="BioVault Player"
                />
              </div>
            )}
          </div>

          {/* Bottom half notepad */}
          <div className="glass p-4 lg:col-span-2">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-slate-500">Deep-Work Notepad</p>
                <h2 className="text-xl font-semibold">Markdown-friendly notes</h2>
              </div>
              <div
                className={`text-xs px-3 py-1 rounded-full transition ${
                  status === "saved"
                    ? "bg-green-500/20 text-green-300 shadow-[0_0_12px_rgba(60,214,122,0.4)]"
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
              onChange={(e) => handleInput(e.target.value)}
              placeholder="Type your bio notes in markdown... (e.g., ## Lecture title)"
              className="mt-4 h-[320px] w-full resize-none rounded-md border border-white/10 bg-black/40 px-4 py-3 text-sm leading-7 text-slate-100 outline-none focus:border-[var(--primary)]/50"
            />
            <p className="mt-2 text-xs text-slate-500">
              Auto-saves 3s after you stop typing. {demoMode && "Running in local demo mode (no Supabase)."}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

