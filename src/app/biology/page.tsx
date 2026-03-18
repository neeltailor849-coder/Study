"use client";

import { useEffect, useRef, useState } from "react";
import { PlayCircle, NotebookPen, Save, Trash2 } from "lucide-react";

const playlists = [
  {
    id: "PLfQnux6VbS3F24kTx5cDIe8JD7BqXc9E5",
    title: "Human Physiology (NCERT aligned)",
  },
  {
    id: "PLfQnux6VbS3H0yFVnMHq_kYyqn1nVbWcv",
    title: "Genetics & Evolution quick review",
  },
  {
    id: "PLfQnux6VbS3GPXxMvmP0xSg6uSPRqCMgf",
    title: "Plant Physiology crash course",
  },
];

export default function BiologyVault() {
  const [selected, setSelected] = useState(playlists[0]);
  const [html, setHtml] = useState("");
  const editorRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const saved = localStorage.getItem(`bio-notes-${selected.id}`);
    setHtml(saved || "");
  }, [selected.id]);

  const saveNotes = () => {
    localStorage.setItem(`bio-notes-${selected.id}`, html);
  };

  const clearNotes = () => {
    setHtml("");
    localStorage.removeItem(`bio-notes-${selected.id}`);
  };

  const exec = (command: string) => {
    document.execCommand(command, false);
    setHtml(editorRef.current?.innerHTML || "");
  };

  return (
    <div className="mx-auto flex min-h-screen max-w-5xl flex-col gap-6 px-6 py-12">
      <header className="flex flex-col gap-2">
        <div className="flex items-center gap-3 text-[var(--primary)]">
          <PlayCircle className="h-6 w-6" />
          <p className="text-sm uppercase tracking-[0.15em] text-[var(--primary)]/80">
            Biology YouTube Vault
          </p>
        </div>
        <h1 className="text-3xl sm:text-4xl text-white">
          Watch + write, without distractions
        </h1>
        <p className="max-w-3xl text-slate-400">
          Curated playlists on top; a rich-text notebook below. Notes persist in
          your browser per playlist so you can pick up exactly where you left
          off.
        </p>
      </header>

      <section className="glass grid grid-cols-1 gap-4 p-4 md:grid-cols-4">
        <div className="md:col-span-1">
          <p className="mb-3 text-xs text-slate-500">Playlists</p>
          <div className="flex flex-col gap-2">
            {playlists.map((p) => (
              <button
                key={p.id}
                onClick={() => setSelected(p)}
                className={`px-3 py-3 text-left text-sm transition duration-300 ease-in-out border border-white/10 rounded-lg ${
                  selected.id === p.id
                    ? "bg-[var(--primary)]/15 text-[var(--primary)] shadow-[0_10px_25px_rgba(10,132,255,0.25)]"
                    : "bg-white/5 text-slate-200 hover:bg-white/10"
                }`}
              >
                {p.title}
              </button>
            ))}
          </div>
        </div>
        <div className="md:col-span-3">
          <div className="aspect-video w-full overflow-hidden border border-white/10 rounded-xl shadow-[0_14px_40px_rgba(0,0,0,0.45)]">
            <iframe
              key={selected.id}
              src={`https://www.youtube.com/embed/videoseries?list=${selected.id}`}
              title={selected.title}
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
              className="h-full w-full"
            />
          </div>
        </div>
      </section>

      <section className="glass flex flex-col p-4">
        <div className="flex flex-wrap items-center gap-3 border-b border-white/10 pb-3">
          <div className="flex items-center gap-2 text-sm font-semibold text-white">
            <NotebookPen className="h-5 w-5" />
            Notes for: {selected.title}
          </div>
          <div className="ml-auto flex items-center gap-2 text-xs text-slate-400">
            <button
              onClick={() => exec("bold")}
              className="rounded-none bg-white/5 px-2 py-1 hover:bg-white/10"
            >
              Bold
            </button>
            <button
              onClick={() => exec("underline")}
              className="rounded-none bg-white/5 px-2 py-1 hover:bg-white/10"
            >
              Underline
            </button>
            <button
              onClick={() => exec("insertUnorderedList")}
              className="rounded-none bg-white/5 px-2 py-1 hover:bg-white/10"
            >
              Bullets
            </button>
            <button
              onClick={saveNotes}
              className="inline-flex items-center gap-1 rounded-none bg-[var(--primary)] px-3 py-1 text-black transition duration-300 hover:shadow-[0_10px_28px_rgba(10,132,255,0.35)]"
            >
              <Save className="h-4 w-4" />
              Save
            </button>
            <button
              onClick={clearNotes}
              className="inline-flex items-center gap-1 rounded-none bg-[var(--alert)] px-3 py-1 text-black transition duration-300 hover:shadow-[0_10px_28px_rgba(255,92,92,0.35)]"
            >
              <Trash2 className="h-4 w-4" />
              Clear
            </button>
          </div>
        </div>
        <div
          ref={editorRef}
          contentEditable
          suppressContentEditableWarning
          onInput={(e) => setHtml((e.target as HTMLDivElement).innerHTML)}
          className="mt-4 min-h-[260px] border border-white/10 bg-black/30 px-4 py-3 text-sm leading-7 text-slate-100 shadow-inner outline-none"
          dangerouslySetInnerHTML={{ __html: html }}
        />
        <p className="mt-2 text-xs text-slate-400">
          Notes are stored locally in this browser for each playlist (keyed by
          playlist id).
        </p>
      </section>
    </div>
  );
}

