import { NextResponse } from "next/server";
import { getServiceSupabase } from "@/lib/supabaseServer";

export const runtime = "nodejs";

export async function POST(req: Request) {
  const supabase = getServiceSupabase();
  const { subject = "Biology", topic = "BioVault", text_content = "" } = await req.json();

  if (!supabase) {
    return NextResponse.json({ ok: true, demo: true });
  }

  const { error } = await supabase.from("inventory_notes").upsert(
    {
      subject,
      topic,
      text_content,
    },
    { onConflict: "subject,topic" }
  );

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ ok: true });
}

export async function GET(req: Request) {
  const supabase = getServiceSupabase();
  const { searchParams } = new URL(req.url);
  const subject = searchParams.get("subject") || undefined;

  if (!supabase) {
    return NextResponse.json({ notes: [] });
  }

  let query = supabase
    .from("inventory_notes")
    .select("topic,text_content,created_at,image_url,subject")
    .order("created_at", { ascending: false });
  if (subject) query = query.eq("subject", subject);

  const { data, error } = await query.limit(10);
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ notes: data });
}
export const dynamic = "force-static";
export const revalidate = 0;

