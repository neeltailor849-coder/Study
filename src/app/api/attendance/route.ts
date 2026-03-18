import { NextResponse } from "next/server";
import { getServiceSupabase } from "@/lib/supabaseServer";

export const runtime = "nodejs";

export async function GET() {
  const supabase = getServiceSupabase();

  const nowIso = new Date().toISOString().slice(0, 10);

  const buildDemo = () => {
    const demo: { date: string; status: string }[] = [];
    const start = new Date("2026-03-01");
    const end = new Date("2026-03-17");
    for (let d = new Date(start); d <= end; d.setDate(d.getDate() + 1)) {
      const iso = d.toISOString().slice(0, 10);
      if (iso <= "2026-03-08") demo.push({ date: iso, status: "Holiday" });
      else if (iso === "2026-03-09") demo.push({ date: iso, status: "Absent" });
      else if (iso === "2026-03-17") demo.push({ date: iso, status: "Absent" });
      else demo.push({ date: iso, status: "Present" });
    }
    return demo;
  };

  const compute = (rows: { date: string; status: string }[]) => {
    if (rows.length === 0) {
      return { percent: 100, present: 0, total: 0, entries: rows };
    }
    const dates = rows.map((r) => r.date).sort();
    const startDate = new Date(dates[0] + "T00:00:00Z");
    const endDate = new Date(nowIso + "T00:00:00Z");
    const daysPassed =
      Math.floor((endDate.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24)) + 1;

    let sundays = 0;
    for (let d = new Date(startDate); d <= endDate; d.setDate(d.getDate() + 1)) {
      if (d.getUTCDay() === 0) sundays += 1;
    }

    const entriesNonSunday = rows.filter(
      (r) => new Date(r.date + "T00:00:00Z").getUTCDay() !== 0
    );
    const holidays = entriesNonSunday.filter((r) => r.status === "Holiday").length;
    const present = entriesNonSunday.filter((r) => r.status === "Present").length;
    const tracked = entriesNonSunday.length;
    const denom = Math.max(1, tracked - holidays);
    const percent = Math.round((present / denom) * 1000) / 10;
    return { percent, present, total: denom, entries: rows };
  };

  if (!supabase) {
    const demo = buildDemo();
    return NextResponse.json(
      { ...compute(demo), demo: true },
      { status: 200, headers: { "Cache-Control": "no-store" } }
    );
  }

  const { data, error } = await supabase
    .from("attendance")
    .select("status,date")
    .lte("date", nowIso)
    .order("date", { ascending: true });

  if (error || !data) {
    const demo = buildDemo();
    return NextResponse.json(
      { ...compute(demo), demo: true },
      { status: 200, headers: { "Cache-Control": "no-store" } }
    );
  }

  return NextResponse.json(
    compute(data),
    { status: 200, headers: { "Cache-Control": "no-store" } }
  );
}
export const dynamic = "force-static";
export const revalidate = 0;

