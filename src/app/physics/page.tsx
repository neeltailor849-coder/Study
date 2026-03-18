"use client";

import { fallbackNotes, fallbackSyllabus, fallbackTests } from "@/lib/sampleData";
import { NoteUpload } from "./NoteUpload";
import { NotebookPen, Sparkles, Trophy, CalendarRange } from "lucide-react";

type TestRow = {
  id: string;
  title: string;
  score: number;
  total: number;
  test_date: string;
};

type SyllabusRow = {
  id: string;
  topic: string;
  status: "not-started" | "in-progress" | "done";
};

type NoteRow = {
  id: string;
  title: string;
  signed_url?: string | null;
  url?: string | null;
  path?: string | null;
};

export default function PhysicsPage() {
  const tests: TestRow[] = fallbackTests as TestRow[];
  const syllabus: SyllabusRow[] = fallbackSyllabus as SyllabusRow[];
  const notes: NoteRow[] = fallbackNotes as NoteRow[];

  const avg =
    tests.length > 0
      ? Math.round(
          (tests.reduce((acc: number, t: TestRow) => acc + (t.score / (t.total || 1)) * 100, 0) /
            tests.length) *
            10
        ) / 10
      : 0;

  const completed = syllabus.filter((s: SyllabusRow) => s.status === "done").length;

  return (
    <div className="mx-auto flex min-h-screen max-w-5xl flex-col gap-8 px-6 py-12">
      <header className="flex flex-col gap-2">
        <div className="flex items-center gap-3 text-[var(--primary)]">
          <NotebookPen className="h-6 w-6" />
          <p className="text-sm uppercase tracking-[0.15em] text-[var(--primary)]/80">
            Physics Tuition Tracker
          </p>
        </div>
        <h1 className="text-3xl sm:text-4xl text-white">Stay on top of offline tests & notes</h1>
        <p className="max-w-3xl text-slate-400">
          (Static preview) Logging is disabled in export mode. Connect Supabase + deploy to enable writes.
        </p>
      </header>

      <section className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <div className="glass p-5 transition duration-300">
          <div className="flex items-center gap-2 text-sm text-slate-300">
            <Trophy className="h-4 w-4 text-[var(--primary)]" />
            Avg. score
          </div>
          <p className="mt-3 text-3xl font-semibold text-white">{avg || "—"}%</p>
          <p className="text-xs text-slate-400">Across {tests.length} logged tests</p>
          <div className="mt-3">
            <div className="xp-bar w-full" style={{ width: `${Math.min(100, avg)}%` }} />
          </div>
        </div>
        <div className="glass p-5 transition duration-300">
          <div className="flex items-center gap-2 text-sm text-slate-300">
            <Sparkles className="h-4 w-4 text-[var(--success)]" />
            Syllabus
          </div>
          <p className="mt-3 text-3xl font-semibold text-white">
            {completed}/{syllabus.length || 1}
          </p>
          <p className="text-xs text-slate-400">Completed topics</p>
        </div>
        <div className="glass p-5 transition duration-300">
          <div className="flex items-center gap-2 text-sm text-slate-300">
            <CalendarRange className="h-4 w-4 text-[var(--primary)]" />
            Recent tests
          </div>
          <p className="mt-3 text-3xl font-semibold text-white">{tests.slice(0, 1)[0]?.score ?? "—"}</p>
          <p className="text-xs text-slate-400">Latest test score</p>
        </div>
      </section>

      <section className="glass p-6">
        <div className="flex items-center justify-between gap-3">
          <h2 className="text-lg font-semibold text-white">Syllabus progress</h2>
          <p className="text-[11px] uppercase tracking-wide text-slate-500">
            Static preview — editing disabled
          </p>
        </div>
        <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-2">
          {syllabus.map((row: SyllabusRow) => (
            <div
              key={row.id}
              className="flex items-center justify-between border border-white/10 bg-white/5 px-4 py-3 text-sm rounded-lg transition duration-300 hover:border-[var(--primary)]/30"
            >
              <div>
                <p className="font-medium text-white">{row.topic}</p>
                <p className="text-[11px] uppercase tracking-wide text-slate-400">
                  {row.status.replace("-", " ")}
                </p>
              </div>
              <span className="bg-white/10 px-3 py-1 text-[11px] text-white rounded-md">
                Locked
              </span>
            </div>
          ))}
          {syllabus.length === 0 && (
            <p className="text-sm text-slate-400">No topics yet — add one after enabling Supabase.</p>
          )}
        </div>
      </section>

      <section className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <NoteUpload />
        <div className="glass p-4">
          <h2 className="text-lg font-semibold text-white">Recent note photos</h2>
          <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
            {notes.map((note: NoteRow) => (
              <div
                key={note.id}
                className="overflow-hidden border border-white/10 bg-white/5 rounded-xl transition duration-300 hover:border-[var(--primary)]/30"
              >
                <div className="aspect-[4/3] w-full bg-black/40">
                  <img
                    src={note.signed_url || note.url || "/placeholder.svg"}
                    alt={note.title}
                    className="h-full w-full object-cover"
                  />
                </div>
                <p className="p-3 text-sm text-white">{note.title}</p>
              </div>
            ))}
          </div>
          {notes.length === 0 && (
            <p className="text-sm text-slate-400">No uploads yet — enable Supabase to sync.</p>
          )}
        </div>
      </section>
    </div>
  );
}

