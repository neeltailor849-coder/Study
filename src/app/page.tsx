"use client";

import Link from "next/link";
import {
  FlaskConical,
  PlayCircle,
  NotebookPen,
  Sparkles,
  ArrowRight,
  Timer,
} from "lucide-react";
import { useEffect, useState } from "react";
import { getMission } from "@/lib/mission";
import { OfflineScanner } from "./components/OfflineScanner";

const cards = [
  {
    title: "Chemistry AI Explainer",
    href: "/chemistry",
    desc: "Groq-powered CBSE explanations with instant board-level practice questions.",
    icon: FlaskConical,
  },
  {
    title: "Physics Tuition Tracker",
    href: "/physics",
    desc: "Log offline test scores, track syllabus progress, and upload photos of handwritten notes.",
    icon: NotebookPen,
  },
  {
    title: "Discipline Layer",
    href: "/discipline",
    desc: "Energy Core, compounding progress graph, attendance pressure, and unbreakable focus mode.",
    icon: Sparkles,
  },
  {
    title: "Mind & Memory",
    href: "/mind-memory",
    desc: "Peak performance scheduler, AI recall gym, and Zen breathing room.",
    icon: Sparkles,
  },
  {
    title: "Biology Command Center",
    href: "/bio-boss",
    desc: "Tulika Mam's NCERT Masterclass playlist, auto-saving rich-text notes, and 15-min Groq PYQ Boss Fights.",
    icon: PlayCircle,
  },
  {
    title: "Truth Terminal",
    href: "/truth-terminal",
    desc: "Accountability pulse: XP check + Groq pep/roast with live terminal stream.",
    icon: Sparkles,
  },
  {
    title: "PYQ Boss Arena",
    href: "/pyq-arena",
    desc: "15-minute CBSE boss fights with Groq grading and neon red timer.",
    icon: SwordIcon,
  },
  {
    title: "Offline Physics Gallery",
    href: "/offline-physics",
    desc: "Handwritten scan thumbnails plus AI 3-bullet summaries.",
    icon: PlayCircle,
  },
];

function SwordIcon(props: any) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" {...props}>
      <path d="M14 3l7 7-2 2-3-3-7.5 7.5-3-3L11 9l-3-3 2-2 7 7" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export default function Home() {
  const [mission, setMission] = useState<string | null>(null);

  useEffect(() => {
    getMission().then(setMission).catch(() => {});
  }, []);

  return (
    <div className="relative isolate min-h-screen overflow-hidden px-6 py-16 sm:px-10 lg:px-16">
      <div className="pointer-events-none absolute inset-0 gridlines" />
      <header className="mx-auto flex max-w-5xl flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-sm text-slate-400">CBSE Class 12 · Board Prep</p>
          <h1 className="mt-2 text-3xl sm:text-4xl font-semibold text-white">
            Study Hub for February 2027 Boards
          </h1>
          <p className="mt-3 max-w-2xl text-base text-slate-400">
            AAA Midnight workspaces for Chemistry, Biology, Physics, discipline, and cognition—built to keep you locked in.
          </p>
          {mission && (
            <div className="mt-3 inline-flex items-center gap-2 rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-xs text-slate-200">
              <Timer className="h-4 w-4 text-[var(--primary)]" />
              <span>Current Mission: {mission}</span>
            </div>
          )}
        </div>
        <Sparkles className="hidden h-10 w-10 text-[var(--primary)] sm:block" />
      </header>

      <div className="mx-auto mt-12 max-w-6xl">
        <OfflineScanner />
      </div>

      <main className="mx-auto mt-6 grid max-w-6xl gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {cards.map((card) => {
          const Icon = card.icon;
          return (
            <Link
              key={card.title}
              href={card.href}
              className="glass group flex flex-col justify-between p-6 transition duration-300 ease-in-out hover:-translate-y-1 ore-glow min-h-[200px]"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="rounded-xl bg-[var(--primary)]/12 p-2 text-[var(--primary)]">
                  <Icon className="h-6 w-6" />
                </div>
                <ArrowRight className="h-5 w-5 text-slate-500 transition group-hover:translate-x-1" />
              </div>
              <div className="mt-6">
                <h2 className="text-xl font-semibold text-white">{card.title}</h2>
                <p className="mt-2 text-sm leading-6 text-slate-400">
                  {card.desc}
                </p>
              </div>
            </Link>
          );
        })}
      </main>
    </div>
  );
}

