import { NextResponse } from "next/server";
import { getServiceSupabase } from "@/lib/supabaseServer";
import { getIsoWeek } from "@/lib/week";

export const runtime = "nodejs";

type DayConfig = {
  day_name: string; // Mon..Sun
  status: string;
  tuition_start?: string | null;
  tuition_end?: string | null;
};

const daysOrder = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

export async function GET() {
  const supabase = getServiceSupabase();
  const { week, year } = getIsoWeek();

  if (!supabase) {
    const demo = daysOrder.map((d) => ({
      day_name: d,
      status: d === "Sun" ? "Self-Study" : "Physics Tuition",
      tuition_start: "14:30",
      tuition_end: "15:30",
      week_number: week,
      year,
    }));
    return NextResponse.json({ week, year, schedule: demo, demo: true });
  }

  const { data, error } = await supabase
    .from("weekly_schedule")
    .select("day_name,status,tuition_start,tuition_end,week_number,year")
    .eq("week_number", week)
    .eq("year", year);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ week, year, schedule: data || [] });
}

export async function POST(req: Request) {
  const supabase = getServiceSupabase();
  if (!supabase) {
    return NextResponse.json({ ok: true, demo: true });
  }
  const { week, year } = getIsoWeek();
  const body = (await req.json()) as { schedule: DayConfig[] };
  const rows =
    body.schedule?.map((item) => ({
      week_number: week,
      year,
      day_name: item.day_name,
      status: item.status,
      tuition_start: item.tuition_start ?? null,
      tuition_end: item.tuition_end ?? null,
    })) ?? [];

  const { error } = await supabase.from("weekly_schedule").upsert(rows, {
    onConflict: "week_number,year,day_name",
  });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ ok: true });
}
export const dynamic = "force-static";
export const revalidate = 0;

