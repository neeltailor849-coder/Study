"use client";

import { useEffect, useState, useCallback } from "react";
import { CheckCircle } from "lucide-react";
import { OfflineScanner } from "../components/OfflineScanner";
import { SkeletonGrid } from "../components/SkeletonGrid";

type Note = {
  topic: string;
  text_content: string;
  created_at: string;
  image_url?: string;
};

type SyllabusItem = {
  topic_id?: string;
  topic_name: string;
  status: string;
};

export default function OfflinePhysicsDashboard() {
  const [notes, setNotes] = useState<Note[]>([]);
  const [syllabus, setSyllabus] = useState<SyllabusItem[]>([]);
  const [pdfs, setPdfs] = useState<{ name: string; url: string }[]>([]);
  const [loadingNotes, setLoadingNotes] = useState(true);
  const [loadingSyl, setLoadingSyl] = useState(true);
  const [loadingPdfs, setLoadingPdfs] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [modalImg, setModalImg] = useState<string | null>(null);
  const [pdfBusy, setPdfBusy] = useState<Record<string, boolean>>({});

  const loadNotes = useCallback(async () => {
    try {
      const notesRes = await fetch("/api/inventory-notes?subject=Physics", { cache: "no-store" }).then((r) => r.json());
      const filtered = (notesRes.notes || []).filter(
        (n: any) => n.topic?.toLowerCase().includes("physics")
      );
      setNotes(filtered);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setLoadingNotes(false);
    }
  }, []);

  const loadSyllabus = useCallback(async () => {
    try {
      const sylRes = await fetch("/api/syllabus", { cache: "no-store" }).then((r) => r.json());
      setSyllabus(sylRes.topics || []);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setLoadingSyl(false);
    }
  }, []);

  const loadPdfs = useCallback(async () => {
    try {
      const pdfRes = await fetch("/api/chapter-pdfs", { cache: "no-store" }).then((r) => r.json());
      setPdfs(pdfRes.files || []);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setLoadingPdfs(false);
    }
  }, []);

  useEffect(() => {
    loadNotes();
    loadSyllabus();
    loadPdfs();
    const handler = () => {
      loadNotes();
      loadSyllabus();
    };
    window.addEventListener("truth-refresh", handler as any);
    return () => window.removeEventListener("truth-refresh", handler as any);
  }, [loadNotes, loadSyllabus, loadPdfs]);

  const handlePdf = useCallback(
    async (note: Note, action: "download" | "view") => {
      const key = `${note.topic}-${note.created_at}-${action}`;
      setPdfBusy((p) => ({ ...p, [key]: true }));
      try {
        const { generatePhysicsPdf } = await import("@/lib/pdf");
        const pdf = generatePhysicsPdf(note.topic || "Physics Topic", note.text_content || "");
        if (action === "download") {
          pdf.save(`${note.topic || "physics"}-notes.pdf`);
        } else {
          const blobUrl = pdf.output("bloburl");
          window.open(blobUrl, "_blank");
        }
      } finally {
        setPdfBusy((p) => {
          const copy = { ...p };
          delete copy[key];
          return copy;
        });
      }
    },
    []
  );

  return (
    <div className="min-h-screen bg-[#0a0a0a] text-white px-6 py-10">
      <div className="mx-auto max-w-6xl space-y-6">
        <header className="space-y-1">
          <p className="text-xs uppercase tracking-[0.2em] text-slate-500">Offline Physics Command</p>
          <h1 className="text-3xl font-semibold">Syllabus + Scanner + XP</h1>
          <p className="text-slate-400 text-sm">Handwriting ingestion, topic tracking, and instant XP rewards.</p>
        </header>

        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          <div className="glass p-4">
            <h3 className="text-sm font-semibold text-slate-200 mb-2">Truth Terminal (live)</h3>
            <iframe
              className="w-full h-[220px] rounded-lg border border-white/10 bg-black"
              src="/truth-terminal"
              title="Truth Terminal"
            />
          </div>
          <OfflineScanner />
        </div>

        <div className="glass p-4">
          <div className="flex items-center justify-between mb-3">
            <div>
              <p className="text-xs text-slate-500 uppercase tracking-[0.2em]">Syllabus Dashboard</p>
              <h3 className="text-lg font-semibold text-white">Physics Topics</h3>
            </div>
          </div>
          {loadingSyl && <SkeletonGrid count={8} />}
          {error && <p className="text-red-300 text-sm">{error}</p>}
          {!loadingSyl && (
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-4">
              {syllabus.map((item) => (
                <div
                  key={item.topic_id || item.topic_name}
                  className={`rounded-lg border px-3 py-3 text-sm transition ${
                    item.status === "Completed"
                      ? "border-emerald-400/60 bg-emerald-500/10 text-emerald-200 shadow-[0_0_18px_rgba(60,214,122,0.4)]"
                      : "border-white/10 bg-white/5 text-slate-200"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span>{item.topic_name}</span>
                    {item.status === "Completed" && <CheckCircle className="h-4 w-4 text-emerald-300" />}
                  </div>
                  <p className="text-[11px] text-slate-400 mt-1">{item.status}</p>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="glass p-4">
          <div className="flex items-center justify-between mb-3">
            <div>
              <p className="text-xs text-slate-500 uppercase tracking-[0.2em]">Notes Gallery</p>
              <h3 className="text-lg font-semibold text-white">Uploads & Summaries</h3>
            </div>
          </div>
          {!loadingNotes && notes.length === 0 ? (
            <div className="text-center text-slate-500 text-sm py-12">
              NO OFFLINE DATA SYNCED. UPLOAD SECURE SCANS TO BEGIN.
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {notes.map((note, idx) => (
                <div
                  key={idx}
                  className="glass p-3 rounded-xl border border-white/10 hover:border-[var(--primary)]/40 hover:shadow-[0_0_20px_rgba(10,132,255,0.25)] transition"
                >
                  {note.image_url && (
                    <div
                      className="h-40 w-full overflow-hidden rounded-lg bg-black/50 cursor-pointer"
                      onClick={() => setModalImg(note.image_url!)}
                    >
                      <img src={note.image_url} className="h-full w-full object-cover" alt={note.topic} />
                    </div>
                  )}
                  <div className="mt-3 space-y-2 text-sm text-slate-200">
                    <p className="text-xs font-semibold text-slate-400 uppercase">{note.topic}</p>
                    <div className="space-y-1 whitespace-pre-wrap">
                      {note.text_content?.split("\n").map((line, i) => (
                        <p key={i}>• {line.replace(/^[-•]\s?/, "")}</p>
                      ))}
                    </div>
                  </div>
                  <p className="mt-3 text-[11px] text-slate-500">
                    Logged: {new Date(note.created_at).toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" })}
                  </p>
                  <div className="mt-2 flex flex-wrap gap-2">
                    <button
                      className="btn px-3 py-2 text-xs bg-white/10 text-slate-200 border border-white/15 hover:shadow-[0_0_18px_rgba(10,132,255,0.3)] disabled:opacity-50 disabled:cursor-not-allowed"
                      disabled={pdfBusy[`${note.topic}-${note.created_at}-download`]}
                      onClick={() => handlePdf(note, "download")}
                    >
                      {pdfBusy[`${note.topic}-${note.created_at}-download`] ? "Generating..." : "Download PDF"}
                    </button>
                    <button
                      className="btn px-3 py-2 text-xs bg-white/10 text-slate-200 border border-white/15 hover:shadow-[0_0_18px_rgba(10,132,255,0.3)] disabled:opacity-50 disabled:cursor-not-allowed"
                      disabled={pdfBusy[`${note.topic}-${note.created_at}-view`]}
                      onClick={() => handlePdf(note, "view")}
                    >
                      {pdfBusy[`${note.topic}-${note.created_at}-view`] ? "Opening..." : "View PDF"}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="glass p-4">
          <div className="flex items-center justify-between mb-3">
            <div>
              <p className="text-xs text-slate-500 uppercase tracking-[0.2em]">Class 12 Master Vault</p>
              <h3 className="text-lg font-semibold text-white">PDF Bookshelf</h3>
            </div>
          </div>
          {loadingPdfs ? (
            <SkeletonGrid count={6} />
          ) : pdfs.length === 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {[...Array(3)].map((_, i) => (
                <div
                  key={i}
                  className="rounded-lg border border-white/5 bg-white/2 text-slate-500 p-4 text-sm text-center"
                >
                  AWAITING DATA SYNC - 0% COMPLETED
                </div>
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {pdfs.map((f, idx) => (
                <div
                  key={idx}
                  className="rounded-lg border border-white/10 bg-white/5 p-4 text-sm text-slate-200 hover:border-[var(--primary)]/40 hover:shadow-[0_0_18px_rgba(10,132,255,0.3)] transition"
                >
                  <p className="font-semibold text-white mb-2">{f.name}</p>
                  <div className="flex gap-2 flex-wrap">
                    <a
                      className="btn px-3 py-2 text-xs bg-white/10 text-slate-200 border border-white/15 hover:shadow-[0_0_18px_rgba(10,132,255,0.3)]"
                      href={f.url}
                      target="_blank"
                      rel="noreferrer"
                    >
                      ??? View PDF
                    </a>
                    <a
                      className="btn px-3 py-2 text-xs bg-white/10 text-slate-200 border border-white/15 hover:shadow-[0_0_18px_rgba(10,132,255,0.3)]"
                      href={f.url}
                      download
                    >
                      ?? Download
                    </a>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {modalImg && (
        <div
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center"
          onClick={() => setModalImg(null)}
        >
          <img src={modalImg} className="max-h-[90vh] max-w-[90vw] object-contain" />
        </div>
      )}
    </div>
  );
}



