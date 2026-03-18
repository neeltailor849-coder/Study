import { NextResponse } from "next/server";
import { getServiceSupabase } from "@/lib/supabaseServer";
import { getIsoWeek } from "@/lib/week";

export const runtime = "nodejs";

export async function GET() {
  const today = new Date();
  const isSunday = today.getDay() === 0;
  const { week, year } = getIsoWeek(today);
  const supabase = getServiceSupabase();

  let weekly_sync_complete = false;

  if (supabase) {
    const { data } = await supabase
      .from("weekly_sync")
      .select("week_number, year")
      .eq("week_number", week)
      .eq("year", year)
      .maybeSingle();
    weekly_sync_complete = Boolean(data);
  }

  return NextResponse.json({
    isSunday,
    weekly_sync_complete,
    week,
    year,
  });
}
export const dynamic = "force-static";
export const revalidate = 0;

