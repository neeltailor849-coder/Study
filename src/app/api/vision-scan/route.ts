import { NextResponse } from "next/server";
import { getServiceSupabase } from "@/lib/supabaseServer";
import Groq from "groq-sdk";
import { NextRequest } from "next/server";
import { createClient } from "@supabase/supabase-js";

export const runtime = "nodejs";

const PROMPT_BASE =
  "You are J.A.R.V.I.S., efficient and slightly sarcastic aide for Neel (2027 boards). Analyze this handwritten note. 1) Extract the text cleanly. 2) Identify EXACTLY which Class 12 NCERT Physics chapter this belongs to from this list: ";
const PROMPT_END =
  ". If it's a new chapter, state that clearly. Output: a) 3 bullets summary, b) Identified Topic, c) A short motivating hypeman quote referencing that topic.";

export async function POST(req: NextRequest) {
  const supabase = getServiceSupabase();
  const form = await req.formData();
  const file = form.get("file") as File | null;
  if (!file || file.size === 0) {
    return NextResponse.json({ error: "File required" }, { status: 400 });
  }

  const groqKey = process.env.NEXT_PUBLIC_GROQ_API_KEY;
  const useDemo = !groqKey;

  let publicUrl: string | null = null;

  if (supabase) {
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
      publicUrl = signed?.signedUrl ?? null;
    }
  }

  // fetch syllabus topics
  let topicsList: string[] = [
    "Electric Charges and Fields",
    "Electrostatic Potential and Capacitance",
    "Current Electricity",
    "Moving Charges and Magnetism",
    "Magnetism and Matter",
    "Electromagnetic Induction",
    "Alternating Current",
    "Electromagnetic Waves",
    "Ray Optics",
    "Wave Optics",
    "Dual Nature of Radiation",
    "Atoms",
    "Nuclei",
    "Semiconductor Electronics",
  ];

  if (supabase) {
    const { data } = await supabase
      .from("syllabus_tracker")
      .select("topic_name")
      .eq("subject", "Physics");
    if (data && data.length) topicsList = data.map((d) => d.topic_name);
  }

  let summary =
    "• Demo: Electric fields and potential differences.\n• Demo: Capacitor charging curves.\n• Demo: Error analysis tips.\n\nIdentified Topic: Electrostatics\nHype: Outstanding work, Sir. You just secured the topic.";
  let identifiedTopic = "Electrostatics";
  let quote = "Outstanding work, Sir. You just secured the topic.";

  if (!useDemo) {
    try {
      const groq = new Groq({ apiKey: groqKey });
      const res = await groq.chat.completions.create({
        model: process.env.GROQ_MODEL || "llama-3.1-8b-instant",
        temperature: 0.3,
        messages: [
          {
            role: "system",
            content: PROMPT_BASE + topicsList.join(", ") + PROMPT_END,
          },
          { role: "user", content: "Transcribe and map this image." },
        ],
      });
      const text = res.choices?.[0]?.message?.content || summary;
      summary = text;
      const match = text.match(/Identified Topic:\s*(.+)/i);
      if (match) identifiedTopic = match[1].trim();
      const quoteMatch = text.match(/Hype:\s*(.+)/i);
      if (quoteMatch) quote = quoteMatch[1].trim();
    } catch (err) {
      console.error("Vision call failed, using fallback", err);
    }
  }

  if (supabase) {
    await supabase.from("inventory_notes").insert({
      subject: "Physics",
      topic: identifiedTopic || "Offline Physics",
      image_url: publicUrl,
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
    image_url: publicUrl,
    identifiedTopic,
    quote,
    demo: useDemo,
  });
}
export const dynamic = "force-static";
export const revalidate = 0;

