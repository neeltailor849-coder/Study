import { NextResponse } from "next/server";
import { getServiceSupabase } from "@/lib/supabaseServer";

export const runtime = "nodejs";

export async function POST(req: Request) {
  const supabase = getServiceSupabase();
  if (!supabase) {
    return NextResponse.json(
      { error: "Supabase env vars missing" },
      { status: 500 }
    );
  }

  const formData = await req.formData();
  const file = formData.get("file") as File | null;
  const title = (formData.get("title") as string | null) ?? "Note";
  const description = (formData.get("description") as string | null) ?? "";

  if (!file || file.size === 0) {
    return NextResponse.json({ error: "File is required" }, { status: 400 });
  }

  const safeName = file.name.replace(/\s+/g, "_");
  const path = `notes/${Date.now()}-${safeName}`;

  const { data: uploadData, error: uploadError } = await supabase.storage
    .from("physics_notes")
    .upload(path, file, {
      contentType: file.type || "application/octet-stream",
      cacheControl: "3600",
      upsert: false,
    });

  if (uploadError || !uploadData?.path) {
    return NextResponse.json(
      { error: uploadError?.message ?? "Upload failed" },
      { status: 500 }
    );
  }

  const { data: signed } = await supabase.storage
    .from("physics_notes")
    .createSignedUrl(uploadData.path, 60 * 60 * 24 * 7); // 7 days

  await supabase.from("note_photos").insert({
    title,
    description,
    path: uploadData.path,
    signed_url: signed?.signedUrl ?? null,
  });

  return NextResponse.json({
    path: uploadData.path,
    signedUrl: signed?.signedUrl ?? null,
  });
}
export const dynamic = "force-static";
export const revalidate = 0;

