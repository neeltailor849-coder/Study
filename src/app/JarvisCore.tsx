"use client";

import { useEffect, useRef, useState } from "react";

type Mode = "idle" | "listening" | "speaking";

export default function JarvisCore() {
  const [mode, setMode] = useState<Mode>("idle");
  const [greetingSent, setGreetingSent] = useState(false);
  const recognitionRef = useRef<any>(null);

  // Daily greeting
  useEffect(() => {
    const key = "jarvis-greet-" + new Date().toISOString().slice(0, 10);
    if (!localStorage.getItem(key)) {
      speak("Systems online. Welcome back, Neel. All study vaults are ready.");
      localStorage.setItem(key, "1");
    }
    setGreetingSent(true);
  }, []);

  const speak = (text: string) => {
    const synth = window.speechSynthesis;
    const utter = new SpeechSynthesisUtterance(text);
    const voices = synth.getVoices();
    const ukMale = voices.find((v) => v.lang.startsWith("en") && v.name.toLowerCase().includes("male"));
    if (ukMale) utter.voice = ukMale;
    synth.cancel();
    synth.speak(utter);
    setMode("speaking");
    utter.onend = () => setMode("idle");
  };

  const startListening = () => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) return;
    const rec = new SpeechRecognition();
    rec.lang = "en-US";
    rec.interimResults = false;
    rec.maxAlternatives = 1;
    recognitionRef.current = rec;
    setMode("listening");
    rec.start();
    rec.onresult = async (e: any) => {
      const transcript = e.results[0][0].transcript;
      setMode("speaking");
      const reply = await callGroq(transcript);
      speak(reply);
    };
    rec.onend = () => {
      if (mode === "listening") setMode("idle");
    };
  };

  const stopListening = () => {
    const rec = recognitionRef.current;
    if (rec) rec.stop();
  };

  const callGroq = async (input: string) => {
    try {
      const res = await fetch("/api/jarvis", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt: input }),
      });
      const data = await res.json();
      return data.content || data.demo || "Acknowledged, Sir.";
    } catch {
      return "Connection failed, Sir.";
    }
  };

  const ringClass =
    mode === "listening"
      ? "animate-ring-listen"
      : mode === "speaking"
        ? "animate-ring-speak"
        : "animate-ring-idle";

  return (
    <button
      aria-label="JARVIS voice core"
      onMouseDown={startListening}
      onMouseUp={stopListening}
      onTouchStart={startListening}
      onTouchEnd={stopListening}
      className={`fixed bottom-6 left-1/2 -translate-x-1/2 rounded-full h-16 w-16 bg-black/60 backdrop-blur-md border border-white/10 shadow-[0_0_20px_rgba(0,122,255,0.5)] flex items-center justify-center ${ringClass}`}
    >
      <span className="h-10 w-10 rounded-full bg-[#007aff]/30 border border-[#007aff]/60" />
    </button>
  );
}

