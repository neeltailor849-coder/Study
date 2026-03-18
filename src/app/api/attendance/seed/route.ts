import { NextResponse } from "next/server";
import { getServiceSupabase } from "@/lib/supabaseServer";

export const runtime = "nodejs";

const TZ_DATE = "2026-03-17"; // current date reference

function buildSeed() {
  const seed: { date: string; status: "Present" | "Absent" | "Holiday" }[] = [];
  const start = new Date("2026-03-01");
  const end = new Date(TZ_DATE);

  for (let d = new Date(start); d <= end; d.setDate(d.getDate() + 1)) {
    const iso = d.toISOString().slice(0, 10);
    if (iso <= "2026-03-08") {
      seed.push({ date: iso, status: "Holiday" });
    } else if (iso === "2026-03-09") {
      seed.push({ date: iso, status: "Absent" });
    } else if (iso === "2026-03-17") {
      seed.push({ date: iso, status: "Absent" });
    } else {
      seed.push({ date: iso, status: "Present" });
    }
  }
  return seed;
}

export async function POST() {
  const supabase = getServiceSupabase();
  if (!supabase) {
    return NextResponse.json(
      { error: "Supabase not configured; seed skipped" },
      { status: 200 }
    );
  }

  try {
    const rows = buildSeed();
    const { error } = await supabase.from("attendance").upsert(rows, {
      onConflict: "date",
    });
    if (error) throw error;
    return NextResponse.json({ ok: true, inserted: rows.length });
  } catch (err: any) {
    return NextResponse.json(
      { error: err?.message || "Seed failed" },
      { status: 500 }
    );
  }
}
export const dynamic = "force-static";
export const revalidate = 0;

