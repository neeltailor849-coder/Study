"use client";

import { useState } from "react";
import { Loader2, UploadCloud } from "lucide-react";
import { useRouter } from "next/navigation";

export function NoteUpload() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (formData: FormData) => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/upload-note", {
        method: "POST",
        body: formData,
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Upload failed");
      router.refresh();
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <form
      className="glass flex flex-col gap-3 p-4"
      action={handleSubmit}
      encType="multipart/form-data"
    >
      <div className="flex items-center gap-2 text-sm font-semibold text-white">
        <UploadCloud className="h-4 w-4" />
        Upload handwritten notes
      </div>
      <input
        name="title"
        placeholder="Title (e.g., Ray Optics derivations)"
        className="border border-white/10 bg-white/5 px-3 py-2 text-sm text-white outline-none transition duration-300 focus:border-[var(--primary)]/60"
      />
      <textarea
        name="description"
        placeholder="Short description (optional)"
        className="min-h-[80px] border border-white/10 bg-white/5 px-3 py-2 text-sm text-white outline-none transition duration-300 focus:border-[var(--primary)]/60"
      />
      <input
        required
        type="file"
        name="file"
        accept="image/*,application/pdf"
        className="text-sm text-slate-200 file:mr-3 file:border-0 file:bg-[var(--primary)] file:px-3 file:py-2 file:text-black file:transition file:duration-300 hover:file:shadow-[0_12px_26px_rgba(10,132,255,0.35)]"
      />
      {error && <p className="text-xs text-red-200">{error}</p>}
      <button
        type="submit"
        disabled={loading}
        className="btn inline-flex items-center justify-center gap-2 bg-[var(--primary)] px-4 py-2 text-sm text-black hover:shadow-[0_12px_30px_rgba(10,132,255,0.4)] disabled:opacity-60"
      >
        {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
        {loading ? "Uploading..." : "Save to vault"}
      </button>
      <p className="text-[11px] text-slate-400">
        Files are stored in the Supabase bucket `physics_notes` and mirrored in
        the `note_photos` table.
      </p>
    </form>
  );
}

