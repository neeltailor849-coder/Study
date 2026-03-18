import { NextResponse } from "next/server";
import Groq from "groq-sdk";

export const runtime = "nodejs";

const SYSTEM_PROMPT =
  "You are a highly advanced, efficient, slightly sarcastic AI assistant named J.A.R.V.I.S., designed to manage Neel's academic schedule for the 2027 boards. Keep responses brief, clinical, and professional. Address the user as Sir or Neel.";

export async function POST(req: Request) {
  const { prompt = "" } = await req.json().catch(() => ({}));
  const groqKey = process.env.NEXT_PUBLIC_GROQ_API_KEY;
  if (!groqKey) {
    return NextResponse.json({ demo: true, content: "Acknowledged, Sir. Awaiting data uplink." });
  }

  const groq = new Groq({ apiKey: groqKey });
  const res = await groq.chat.completions.create({
    model: process.env.GROQ_MODEL || "llama-3.1-8b-instant",
    messages: [
      { role: "system", content: SYSTEM_PROMPT },
      { role: "user", content: prompt },
    ],
    temperature: 0.4,
  });
  const content = res.choices?.[0]?.message?.content || "Ready, Sir.";
  return NextResponse.json({ content });
}
export const dynamic = "force-static";
export const revalidate = 0;

