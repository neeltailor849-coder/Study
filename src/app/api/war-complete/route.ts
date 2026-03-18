import { NextResponse } from "next/server";
import { getServiceSupabase } from "@/lib/supabaseServer";
import { getIsoWeek } from "@/lib/week";

export const runtime = "nodejs";

export async function POST() {
  const supabase = getServiceSupabase();
  if (!supabase) {
    return NextResponse.json({ ok: true, demo: true });
  }
  const { week, year } = getIsoWeek();
  const { error } = await supabase.from("weekly_sync").upsert({
    week_number: week,
    year,
    completed_at: new Date().toISOString(),
  });
  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
  return NextResponse.json({ ok: true });
}
export const dynamic = "force-static";
export const revalidate = 0;

