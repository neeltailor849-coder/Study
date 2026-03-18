"use client";

import { useState } from "react";
import { Loader2, UploadCloud, X } from "lucide-react";

type Props = {
  onComplete?: () => void;
};

export function OfflineScanner({ onComplete }: Props) {
  const [files, setFiles] = useState<File[]>([]);
  const [loading, setLoading] = useState(false);
  const [summary, setSummary] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const onFiles = (list: FileList | null) => {
    if (!list || !list.length) return;
    const arr = Array.from(list);
    setFiles((prev) => [...prev, ...arr]);
  };

  const removeFile = (idx: number) => {
    setFiles((prev) => prev.filter((_, i) => i !== idx));
  };

  const processBatch = async () => {
    if (files.length === 0) return;
    setLoading(true);
    setError(null);
    setSummary(null);
    try {
      const key = process.env.NEXT_PUBLIC_GROQ_API_KEY;
      if (!key) throw new Error("NEXT_PUBLIC_GROQ_API_KEY missing");

      const dataUrls = await Promise.all(
        files.map(
          (file) =>
            new Promise<string>((resolve, reject) => {
              const reader = new FileReader();
              reader.onload = () => resolve(reader.result as string);
              reader.onerror = () => reject(new Error("Failed to read file"));
              reader.readAsDataURL(file);
            })
        )
      );

      const groqRes = await fetch("https://api.groq.com/openai/v1/chat/completions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${key}`,
        },
        body: JSON.stringify({
          model: process.env.NEXT_PUBLIC_GROQ_MODEL || "llama-3.2-11b-vision-preview",
          temperature: 0.4,
          messages: [
            {
              role: "system",
              content:
                "Analyze these handwritten Class 12 Physics notes. Extract core concepts, identify the closest NCERT chapter, give a 3-bullet summary, and end with a hype motivational line.",
            },
            {
              role: "user",
              content: [
                { type: "text", text: `There are ${files.length} pages. Treat them as one lecture.` },
                ...dataUrls.map((url) => ({ type: "image_url", image_url: { url } })),
              ],
            },
          ],
        }),
      });

      const groqJson = await groqRes.json();
      if (!groqRes.ok) throw new Error(groqJson?.error?.message || "Groq request failed");

      const text =
        groqJson?.choices?.[0]?.message?.content ||
        "Synced successfully, but no content was returned.";

      setSummary(text);
      window.dispatchEvent(new CustomEvent("truth-refresh", { detail: text }));
      onComplete?.();
      setFiles([]);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={`glass border border-white/10 p-5 transition`}>
      <div className="flex items-center gap-3 mb-3">
        <UploadCloud className="h-5 w-5 text-[var(--primary)]" />
        <div>
          <p className="text-xs text-slate-500 uppercase tracking-[0.2em]">Offline Physics Scanner</p>
          <h3 className="text-lg font-semibold text-white">Batch Upload (2-3 pages)</h3>
        </div>
      </div>

      <label className="mt-2 flex cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-white/15 bg-white/5 px-4 py-10 text-sm text-slate-300 min-h-[180px]">
        {loading ? (
          <span className="flex items-center gap-2">
            <Loader2 className="h-4 w-4 animate-spin" /> Processing...
          </span>
        ) : (
          <>
            <span>Drag & Drop or Click to upload (2-3 images)</span>
            <span className="text-xs text-slate-500">We merge pages into one recap</span>
          </>
        )}
        <input
          type="file"
          accept="image/*"
          multiple
          capture="environment"
          className="hidden"
          onChange={(e) => onFiles(e.target.files)}
        />
      </label>

      {files.length > 0 && (
        <div className="mt-3 overflow-x-auto">
          <div className="flex gap-3">
            {files.map((f, i) => (
              <div key={i} className="relative min-w-[96px] h-24 rounded-lg border border-white/10 bg-white/5 overflow-hidden">
                <button
                  onClick={() => removeFile(i)}
                  className="absolute right-1 top-1 rounded-full bg-black/70 p-1"
                >
                  <X className="h-3 w-3 text-white" />
                </button>
                <div className="text-[10px] p-2 text-slate-300 break-words">{f.name}</div>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="mt-4 flex gap-3 flex-wrap">
        <button
          onClick={processBatch}
          disabled={loading || files.length === 0}
          className="btn px-4 py-2 text-sm min-h-[48px] bg-[var(--primary)] text-white disabled:opacity-60"
        >
          {loading ? "Processing..." : "Sync Batch to Vault"}
        </button>
        {error && <p className="text-xs text-red-300">{error}</p>}
      </div>

      {summary && (
        <div className="mt-3 rounded-lg border border-white/10 bg-black/40 p-3 text-sm text-slate-100 whitespace-pre-wrap">
          {summary}
        </div>
      )}
    </div>
  );
}

