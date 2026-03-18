"use client";

import { useState } from "react";
import { FlaskConical, Sparkles, Loader2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { checkWarRoom } from "@/lib/warGuard";

export default function ChemistryPage() {
  const [topic, setTopic] = useState("Electrochemistry");
  const [loading, setLoading] = useState(false);
  const [answer, setAnswer] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();

  useEffect(() => {
    checkWarRoom(router);
  }, [router]);

  const handleExplain = async () => {
    setLoading(true);
    setError(null);
    setAnswer("");

    try {
      const res = await fetch("/api/chem-explain", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ topic }),
      });
      if (!res.ok || !res.body) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error || "Request failed");
      }

      const reader = res.body.getReader();
      const decoder = new TextDecoder();

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        const chunk = decoder.decode(value, { stream: true });

        const lines = chunk
          .split("\n")
          .map((l) => l.trim())
          .filter(Boolean);

        for (const raw of lines) {
          let line = raw;
          if (line.startsWith("data:")) line = line.replace(/^data:\s*/, "");
          if (line === "[DONE]") continue;

          try {
            const json = JSON.parse(line);
            const delta =
              json?.choices?.[0]?.delta?.content ??
              json?.choices?.[0]?.message?.content ??
              json?.message?.content ??
              json?.response ??
              "";
            if (delta) setAnswer((prev) => (prev || "") + delta);
          } catch {
            setAnswer((prev) => (prev || "") + line);
          }
        }
      }
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto flex min-h-screen max-w-5xl flex-col gap-8 px-6 py-12">
      <header className="flex flex-col gap-3">
        <div className="flex items-center gap-3 text-[var(--primary)]">
          <FlaskConical className="h-6 w-6" />
          <p className="text-sm uppercase tracking-[0.15em] text-[var(--primary)]/80">
            Chemistry AI Explainer
          </p>
        </div>
        <h1 className="text-3xl sm:text-4xl text-white">
          Elite AI Explainer for CBSE Chemistry
        </h1>
        <p className="max-w-3xl text-slate-400">
          Type any Class 12 topic and get a concise, engaging explanation with
          three board-level practice questions at the end.
        </p>
      </header>

      <section className="glass p-6">
        <label className="text-sm font-medium text-slate-200">
          Topic or sub-topic
        </label>
        <div className="mt-3 flex flex-col gap-3 sm:flex-row">
          <input
            value={topic}
            onChange={(e) => setTopic(e.target.value)}
            className="w-full border border-white/10 bg-white/5 px-4 py-3 text-white outline-none ring-0 placeholder:text-slate-500 focus:border-[var(--primary)]/60 transition duration-300"
            placeholder="e.g., Coordination Compounds"
          />
          <button
            onClick={handleExplain}
            disabled={loading || !topic.trim()}
            className={`btn inline-flex items-center justify-center gap-2 px-5 py-3 text-sm disabled:cursor-not-allowed ${
              loading ? "btn-alert" : "btn-primary"
            } disabled:bg-[var(--primary)]/40`}
          >
            {loading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Thinking
              </>
            ) : (
              <>
                <Sparkles className="h-4 w-4" />
                Explain it
              </>
            )}
          </button>
        </div>
        <p className="mt-2 text-xs text-slate-500">
          Prompts use a low-temperature, fast model for crisp exam-ready writing. Adjust via OPENAI_MODEL in .env.local.
        </p>
      </section>

      <section className="glass min-h-[320px] p-6">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold text-white">Output</h2>
          {loading && (
            <span className="text-xs text-slate-400">Generating...</span>
          )}
        </div>
        <div className="mt-4 min-h-[220px] whitespace-pre-wrap text-sm leading-6 text-slate-200">
          {error && (
            <p className="border border-[var(--alert)]/40 bg-[var(--alert)]/12 px-4 py-3 text-[var(--alert)]">
              {error}
            </p>
          )}
          {!error && (answer || loading) && (
            <p className="animate-[fadeIn_0.3s_ease]">{answer}</p>
          )}
          {!error && !answer && (
            <p className="text-slate-400">
              Ask for a topic to see the AI explainer stream in.
            </p>
          )}
        </div>
      </section>
    </div>
  );
}

