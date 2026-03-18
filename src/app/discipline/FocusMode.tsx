"use client";

import { useEffect, useRef, useState } from "react";

const PHASES = [25, 5]; // work, break minutes

export function FocusMode() {
  const [isRunning, setIsRunning] = useState(false);
  const [phaseIndex, setPhaseIndex] = useState(0);
  const [secondsLeft, setSecondsLeft] = useState(PHASES[0] * 60);
  const [failed, setFailed] = useState(false);
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    const onVisibility = () => {
      if (document.visibilityState === "hidden" && isRunning) {
        failSession("Window lost focus during session");
      }
    };
    document.addEventListener("visibilitychange", onVisibility);
    return () => document.removeEventListener("visibilitychange", onVisibility);
  }, [isRunning]);

  useEffect(() => {
    if (!isRunning || failed) return;
    timerRef.current = setInterval(() => {
      setSecondsLeft((s) => {
        if (s <= 1) {
          handlePhaseComplete();
          return 0;
        }
        return s - 1;
      });
    }, 1000);
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isRunning, failed, phaseIndex]);

  const handlePhaseComplete = () => {
    if (phaseIndex === 0) {
      // work complete, start break
      setPhaseIndex(1);
      setSecondsLeft(PHASES[1] * 60);
    } else {
      // full pomodoro done
      resetSession(true);
    }
  };

  const resetSession = (success?: boolean) => {
    setIsRunning(false);
    setFailed(!success);
    setPhaseIndex(0);
    setSecondsLeft(PHASES[0] * 60);
  };

  const failSession = async (reason: string) => {
    if (timerRef.current) clearInterval(timerRef.current);
    setFailed(true);
    setIsRunning(false);
    try {
      await fetch("/api/xp-penalty", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ reason, xp: -20 }),
      });
    } catch (e) {
      console.error("Penalty log failed", e);
    }
  };

  const start = async () => {
    setFailed(false);
    setPhaseIndex(0);
    setSecondsLeft(PHASES[0] * 60);
    setIsRunning(true);
    if (document.fullscreenEnabled && !document.fullscreenElement) {
      try {
        await document.documentElement.requestFullscreen();
      } catch {
        /* ignore */
      }
    }
  };

  const minutes = String(Math.floor(secondsLeft / 60)).padStart(2, "0");
  const seconds = String(secondsLeft % 60).padStart(2, "0");
  const isBreak = phaseIndex === 1;

  return (
    <div className={`glass p-5 space-y-3 ${failed ? "ring-2 ring-[#ff3333]/70" : ""}`}>
      <div className="flex items-center justify-between">
        <div>
          <p className="text-xs text-slate-500">Unbreakable Focus</p>
          <h3 className="text-lg font-semibold text-white">Pomodoro</h3>
        </div>
        <span className={`text-xs ${failed ? "text-[#ff7a7a]" : "text-slate-400"}`}>
          {failed ? "Failed (XP -20)" : isRunning ? (isBreak ? "Break" : "Deep Work") : "Ready"}
        </span>
      </div>
      <div className="flex items-baseline gap-2">
        <span className="text-5xl font-bold text-white">{minutes}</span>
        <span className="text-4xl font-bold text-white">:</span>
        <span className="text-5xl font-bold text-white">{seconds}</span>
      </div>
      <p className="text-sm text-slate-400">
        If you leave the window before the cycle ends, you lose XP automatically.
      </p>
      <div className="flex gap-3">
        <button
          onClick={start}
          className="btn btn-primary px-4 py-2 text-sm"
        >
          Start 25 + 5
        </button>
        <button
          onClick={() => resetSession(false)}
          className="btn btn-alert px-4 py-2 text-sm"
        >
          Reset
        </button>
      </div>
    </div>
  );
}

