import { NextResponse } from "next/server";
import { getServiceSupabase } from "@/lib/supabaseServer";
import {
  fallbackAttendance,
  fallbackStudyHours,
  fallbackStreak,
} from "@/lib/sampleData";

export const dynamic = "force-static";
export const revalidate = 0;

export async function GET() {
  const supabase = getServiceSupabase();

  const streakRow =
    (await supabase
      ?.from("streak_status")
      .select("current_streak,last_activity")
      .order("last_activity", { ascending: false })
      .limit(1)
      .single())?.data || fallbackStreak;

  const attendanceRow =
    (await supabase
      ?.from("attendance_stats")
      .select("total_days,attended_days,updated_at")
      .order("updated_at", { ascending: false })
      .limit(1)
      .single())?.data || fallbackAttendance;

  const hoursRows =
    (await supabase
      ?.from("study_hours")
      .select("date,hours")
      .order("date", { ascending: true })
      .limit(30))?.data || fallbackStudyHours;

  return NextResponse.json({
    streak: streakRow,
    attendance: attendanceRow,
    hours: hoursRows,
  });
}

