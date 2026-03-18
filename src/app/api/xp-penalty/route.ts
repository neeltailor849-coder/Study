import { NextResponse } from "next/server";
import { getServiceSupabase } from "@/lib/supabaseServer";

export async function POST(req: Request) {
  const supabase = getServiceSupabase();
  if (!supabase) {
    return NextResponse.json(
      { error: "Supabase not configured" },
      { status: 500 }
    );
  }

  try {
    const { xp = -15 } = await req.json();
    await supabase.from("xp_tracker").insert({
      activity_type: "focus_penalty",
      xp_earned: xp,
    } as any);
    return NextResponse.json({ ok: true });
  } catch (error: unknown) {
    console.error(error);
    return NextResponse.json({ error: "Failed to log penalty" }, { status: 500 });
  }
}
export const dynamic = "force-static";
export const revalidate = 0;

