import { NextResponse } from "next/server";
import Groq from "groq-sdk";
import { getServiceSupabase } from "@/lib/supabaseServer";

export const runtime = "nodejs";

const SYSTEM_PROMPT = `You are J.A.R.V.I.S., a highly advanced, efficient, slightly sarcastic academic aide for Neel (2027 boards). Keep responses brief, clinical, and professional, addressing the user as Sir or Neel. Generate active-recall prompts using the Feynman Technique and mnemonic hooks.
Rules:
- Be concise and actionable.
- Include 2 short Feynman-style explain-it-back challenges.
- Include 2 mnemonic devices (acronym or vivid imagery).
- Finish with 3 rapid-fire quiz questions with answers hidden as spoiler format (Q then A after bullet).
- Use bullet points; no fluff.`;

export async function POST(req: Request) {
  const { topic = "recent notes" } = await req.json().catch(() => ({}));

  const supabase = getServiceSupabase();
  let notes = "No inventory notes available.";

  if (supabase) {
    const { data } = await supabase
      .from("inventory_notes")
      .select("text_content,topic")
      .order("updated_at", { ascending: false })
      .limit(1);
    if (data && data.length) {
      notes = `Topic: ${data[0].topic}\nNotes:\n${data[0].text_content ?? ""}`;
    }
  }

  const groqKey = process.env.NEXT_PUBLIC_GROQ_API_KEY;
  if (!groqKey) {
    return NextResponse.json(
      { demo: true, content: demoText(notes) },
      { status: 200 }
    );
  }

  const groq = new Groq({ apiKey: groqKey });

  const stream = await groq.chat.completions.create({
    model: process.env.GROQ_MODEL || "llama-3.1-8b-instant",
    stream: true,
    temperature: 0.4,
    messages: [
      { role: "system", content: SYSTEM_PROMPT },
      { role: "user", content: `Generate active recall for: ${topic}\nContext:\n${notes}` },
    ],
  });

  const encoder = new TextEncoder();
  const readable = new ReadableStream({
    async start(controller) {
      for await (const chunk of stream) {
        const text =
          chunk?.choices?.[0]?.delta?.content ||
          chunk?.choices?.[0]?.message?.content ||
          "";
        if (text) controller.enqueue(encoder.encode(text));
      }
      controller.close();
    },
  });

  return new NextResponse(readable, {
    headers: {
      "Content-Type": "text/event-stream",
      "Cache-Control": "no-store",
      Connection: "keep-alive",
      "X-Accel-Buffering": "no",
    },
  });
}

function demoText(topic: string) {
  return `Feynman Quick Explain:
- In 2 lines, explain ${topic} as if teaching a 10-year-old.
- Identify one confusion point and resolve it in a sentence.

Mnemonics:
- Acronym: ION (Input, Organize, Narrate) for quick reteach.
- Image: Picture a neon sticky note stack flowing into a clear jar: capture -> condense -> recall.

Rapid Quiz (hide answers mentally):
- Q: What is the core idea? A: Condense and restate simply.
- Q: Give the 3-step mnemonic. A: Input, Organize, Narrate.
- Q: One misconception? A: Assuming rote reading = learning.`;
}
export const dynamic = "force-static";
export const revalidate = 0;

