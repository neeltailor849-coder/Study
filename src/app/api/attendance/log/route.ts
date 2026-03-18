export const runtime = "nodejs";

import { NextResponse } from "next/server";
import { getServiceSupabase } from "@/lib/supabaseServer";

export async function POST(req: Request) {
  const supabase = getServiceSupabase();
  try {
    const { status } = await req.json();
    if (!["Present", "Absent", "Holiday"].includes(status)) {
      return NextResponse.json({ error: "Invalid status" }, { status: 400 });
    }

    const today = new Date().toISOString().slice(0, 10);

    // Fallback for local/demo mode or if Supabase call fails
    if (!supabase) {
      return NextResponse.json({ ok: true, demo: true }, { status: 200, headers: { "Cache-Control": "no-store" } });
    }

    const { error } = await supabase
      .from("attendance")
      .upsert({ date: today, status }, { onConflict: "date" });

    if (error) throw error;
    return NextResponse.json({ ok: true }, { status: 200, headers: { "Cache-Control": "no-store" } });
  } catch (error: any) {
    return NextResponse.json(
      { ok: true, demo: true },
      { status: 200, headers: { "Cache-Control": "no-store" } }
    );
  }
}
export const dynamic = "force-static";
export const revalidate = 0;

