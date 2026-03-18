"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Loader2, Sword, Timer, Sparkles } from "lucide-react";

const debounce = (fn: (...args: any[]) => void, ms: number) => {
  let t: NodeJS.Timeout;
  return (...args: any[]) => {
    clearTimeout(t);
    t = setTimeout(() => fn(...args), ms);
  };
};

export default function PyqArena() {
  const [subject, setSubject] = useState("Biology");
  const [chapter, setChapter] = useState("Redox Reactions");
  const [phase, setPhase] = useState<"setup" | "fight" | "grading">("setup");
  const [timer, setTimer] = useState(15 * 60);
  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const [questions, setQuestions] = useState("");
  const [answers, setAnswers] = useState("");
  const [streamingQ, setStreamingQ] = useState(false);
  const [grading, setGrading] = useState(false);
  const [gradeText, setGradeText] = useState("");
  const [error, setError] = useState<string | null>(null);

  const startTimer = () => {
    if (timerRef.current) clearInterval(timerRef.current);
    setTimer(15 * 60);
    timerRef.current = setInterval(() => {
      setTimer((t) => {
        if (t <= 1) {
          clearInterval(timerRef.current!);
          setPhase("grading");
          gradeAnswers();
          return 0;
        }
        return t - 1;
      });
    }, 1000);
  };

  const enterArena = () => {
    setPhase("fight");
    setQuestions("");
    setAnswers("");
    setGradeText("");
    setError(null);
    summonQuestions();
    startTimer();
  };

  const summonQuestions = async () => {
    setStreamingQ(true);
    try {
      const res = await fetch("/api/pyq-arena/questions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ chapter }),
      });
      if (!res.ok || !res.body) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error || "Failed to fetch questions");
      }
      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        const chunk = decoder.decode(value, { stream: true });
        setQuestions((prev) => prev + chunk);
      }
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setStreamingQ(false);
    }
  };

  const gradeAnswers = async () => {
    setGrading(true);
    setGradeText("");
    try {
      const res = await fetch("/api/pyq-arena/grade", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ chapter, questions, answers }),
      });
      if (!res.ok || !res.body) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error || "Grading failed");
      }
      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        const chunk = decoder.decode(value, { stream: true });
        setGradeText((prev) => prev + chunk);
      }
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setGrading(false);
    }
  };

  const timerDisplay = `${Math.floor(timer / 60)
    .toString()
    .padStart(2, "0")}:${(timer % 60).toString().padStart(2, "0")}`;

  const accentClass = phase === "fight" || phase === "grading" ? "text-[#ff2a2a]" : "text-[var(--primary)]";
  const borderAccent = phase === "fight" || phase === "grading" ? "border-[#ff2a2a]" : "border-white/10";

  return (
    <div className="min-h-screen bg-[#0a0a0a] text-white transition-colors duration-500">
      <div className="mx-auto flex max-w-5xl flex-col gap-6 px-6 py-10">
        <header className="space-y-2">
          <p className={`text-xs uppercase tracking-[0.2em] ${accentClass}`}>PYQ Boss Fight Arena</p>
          <h1 className="text-3xl font-semibold">High-pressure CBSE simulator</h1>
          <p className="text-slate-400">
            Timed 15-minute recall, streamed Groq questions, and strict grading. Accent shifts to neon red in the arena.
          </p>
        </header>

        {phase === "setup" && (
          <section className="glass p-5 border border-white/10">
            <div className="grid gap-4 md:grid-cols-2">
              <div>
                <p className="text-xs text-slate-400">Subject</p>
                <select
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  className="w-full rounded-md border border-white/10 bg-black/40 px-3 py-2 text-sm text-white"
                >
                  <option>Biology</option>
                  <option>Chemistry</option>
                  <option>Physics</option>
                </select>
              </div>
              <div>
                <p className="text-xs text-slate-400">Chapter</p>
                <input
                  value={chapter}
                  onChange={(e) => setChapter(e.target.value)}
                  className="w-full rounded-md border border-white/10 bg-black/40 px-3 py-2 text-sm text-white"
                  placeholder="e.g., Redox Reactions"
                />
              </div>
            </div>
            <button
              onClick={enterArena}
              className="mt-4 btn px-5 py-3 text-sm bg-[#ff2a2a] text-black hover:shadow-[0_12px_30px_rgba(255,42,42,0.5)]"
            >
              Enter the Arena
            </button>
          </section>
        )}

        {(phase === "fight" || phase === "grading") && (
          <section className={`glass p-5 border ${borderAccent}`}>
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-3">
                <Timer className={`h-6 w-6 ${accentClass}`} />
                <p className={`text-3xl font-bold ${accentClass}`}>{timerDisplay}</p>
              </div>
              <p className="text-sm text-slate-400">
                Subject: {subject} · Chapter: {chapter}
              </p>
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              <div className="rounded-lg border border-white/10 bg-black/40 p-3 min-h-[240px]">
                <p className="text-xs text-slate-400 mb-2">Questions (streaming)</p>
                <div className="text-sm leading-6 whitespace-pre-wrap">
                  {error && <span className="text-[#ff7a7a]">{error}</span>}
                  {!error &&
                    (questions || (streamingQ ? "Summoning questions..." : "Ready."))}
                </div>
              </div>
              <div className="rounded-lg border border-white/10 bg-black/40 p-3">
                <p className="text-xs text-slate-400 mb-2">Your answers</p>
                <textarea
                  value={answers}
                  onChange={(e) => setAnswers(e.target.value)}
                  className="w-full h-48 rounded-md border border-white/10 bg-black/60 px-3 py-2 text-sm text-white outline-none focus:border-[#ff2a2a]/50"
                  placeholder="Type your answers before time ends..."
                />
              </div>
            </div>

            <div className="mt-4 flex gap-3">
              <button
                onClick={() => {
                  setPhase("grading");
                  gradeAnswers();
                }}
                className="btn px-4 py-2 text-sm bg-[#ff2a2a] text-black hover:shadow-[0_12px_30px_rgba(255,42,42,0.45)]"
              >
                Submit & Grade
              </button>
              {streamingQ && (
                <span className="flex items-center gap-2 text-xs text-slate-400">
                  <Loader2 className="h-4 w-4 animate-spin" /> Streaming questions...
                </span>
              )}
            </div>

            {phase === "grading" && (
              <div className="mt-4 rounded-lg border border-[#ff2a2a]/50 bg-black/60 p-3 min-h-[140px]">
                <p className="text-xs text-slate-400 mb-2">Score & Critique</p>
                <div className="text-sm leading-6 whitespace-pre-wrap text-[#ffb3b3]">
                  {grading ? "Grading..." : gradeText || "Awaiting grade..."}
                </div>
              </div>
            )}
          </section>
        )}
      </div>
    </div>
  );
}

