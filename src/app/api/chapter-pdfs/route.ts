import { NextResponse } from "next/server";
import { getServiceSupabase } from "@/lib/supabaseServer";

export const runtime = "nodejs";
export const dynamic = "force-static";
export const revalidate = 0;

export async function GET() {
  const supabase = getServiceSupabase();
  if (!supabase) {
    return NextResponse.json({
      demo: true,
      files: [
        { name: "Chapter 1 - Electric Charges.pdf", url: "https://example.com/demo1.pdf" },
        { name: "Chapter 2 - Electrostatic Potential.pdf", url: "https://example.com/demo2.pdf" },
      ],
    });
  }

  const { data, error } = await supabase.storage.from("chapter_pdfs").list("", {
    limit: 100,
  });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  const files = await Promise.all(
    (data || []).map(async (f) => {
      const { data: signed } = await supabase.storage
        .from("chapter_pdfs")
        .createSignedUrl(f.name, 60 * 60); // 1h
      return { name: f.name, url: signed?.signedUrl };
    })
  );

  return NextResponse.json({ files });
}

