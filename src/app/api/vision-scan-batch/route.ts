import { NextResponse } from "next/server";
import Groq from "groq-sdk";
import { getServiceSupabase } from "@/lib/supabaseServer";

export const runtime = "nodejs";

const BASE_PROMPT =
  "You are J.A.R.V.I.S. Analyze these handwritten Class 12 Physics pages as one lecture. Extract core concepts, identify the exact NCERT chapter, and give ONE unified summary plus a short motivating quote mentioning the chapter.";

export async function POST(req: Request) {
  const supabase = getServiceSupabase();
  const form = await req.formData();
  const files = form.getAll("files") as File[];

  if (!files || files.length === 0) {
    return NextResponse.json({ error: "No files provided" }, { status: 400 });
  }

  const groqKey = process.env.NEXT_PUBLIC_GROQ_API_KEY;
  const useDemo = !groqKey;

  // upload files
  const publicUrls: string[] = [];
  if (supabase) {
    for (const file of files) {
      const path = `physics_scans/${Date.now()}-${file.name.replace(/\s+/g, "_")}`;
      const { error: uploadErr } = await supabase.storage
        .from("physics_scans")
        .upload(path, file, {
          cacheControl: "3600",
          upsert: false,
          contentType: file.type || "image/png",
        });
      if (!uploadErr) {
        const { data: signed } = await supabase.storage
          .from("physics_scans")
          .createSignedUrl(path, 60 * 60 * 24 * 7);
        if (signed?.signedUrl) publicUrls.push(signed.signedUrl);
      }
    }
  }

  let summary =
    "• Demo batch summary.\n• Concepts merged.\n• Great hustle, Sir.\nIdentified Topic: Electromagnetic Induction\nHype: Outstanding work consolidating your notes today.";
  let identifiedTopic = "Electromagnetic Induction";
  let quote = "Outstanding work consolidating your notes today.";

  if (!useDemo) {
    try {
      const groq = new Groq({ apiKey: groqKey });
      const res = await groq.chat.completions.create({
        model: process.env.GROQ_MODEL || "llama-3.1-8b-instant",
        temperature: 0.3,
        messages: [
          { role: "system", content: BASE_PROMPT },
          {
            role: "user",
            content: `There are ${files.length} pages uploaded. Read them as one lecture and respond with: Summary bullets, Identified Chapter, Motivational quote.`,
          },
        ],
      });
      const text = res.choices?.[0]?.message?.content || summary;
      summary = text;
      const match = text.match(/Identified Topic:\s*(.+)/i) || text.match(/Identified Chapter:\s*(.+)/i);
      if (match) identifiedTopic = match[1].trim();
      const qMatch = text.match(/Hype:\s*(.+)/i) || text.match(/Quote:\s*(.+)/i);
      if (qMatch) quote = qMatch[1].trim();
    } catch (err) {
      console.error("Groq batch failed", err);
    }
  }

  if (supabase) {
    await supabase.from("inventory_notes").insert({
      subject: "Physics",
      topic: identifiedTopic || "Offline Physics",
      image_url: publicUrls[0] ?? null,
      text_content: summary,
    });
    if (identifiedTopic) {
      await supabase
        .from("syllabus_tracker")
        .update({ status: "Completed" })
        .eq("subject", "Physics")
        .eq("topic_name", identifiedTopic);
    }
    await supabase.from("xp_tracker").insert({
      activity_type: "physics_test",
      xp_earned: 50,
    } as any);
  }

  return NextResponse.json({
    summary,
    identifiedTopic,
    quote,
    image_urls: publicUrls,
    demo: useDemo,
  });
}
export const dynamic = "force-static";
export const revalidate = 0;

