import { NextResponse } from "next/server";
import Groq from "groq-sdk";

export const runtime = "nodejs";

const SYSTEM_PROMPT = `You are J.A.R.V.I.S., a highly advanced, efficient, slightly sarcastic academic aide for Neel (2027 boards). Keep responses brief, clinical, and professional, addressing the user as Sir or Neel.
You typically allocate 1 hour between 4:00 PM and 6:00 PM. Based on sleep, energy, and mood, prescribe exact study duration today and intensity level.`;

export async function POST(req: Request) {
  const { sleep = 7, energy = 6, mood = "Chill" } = await req.json().catch(() => ({}));

  const groqKey = process.env.NEXT_PUBLIC_GROQ_API_KEY;
  if (!groqKey) {
    const demo = `Plan: 45 minutes at medium intensity. Sleep=${sleep}h, Energy=${energy}/10, Mood=${mood}. Focus on review + 2 PYQs.`;
    return NextResponse.json({ demo, content: demo });
  }

  const groq = new Groq({ apiKey: groqKey });

  const stream = await groq.chat.completions.create({
    model: process.env.GROQ_MODEL || "llama-3.1-8b-instant",
    stream: true,
    temperature: 0.4,
    messages: [
      { role: "system", content: SYSTEM_PROMPT },
      {
        role: "user",
        content: `Sleep: ${sleep} hours. Energy: ${energy}/10. Mood: ${mood}. Provide today's plan.`,
      },
    ],
  });

  const encoder = new TextEncoder();
  const readable = new ReadableStream({
    async start(controller) {
      for await (const chunk of stream) {
        const text = ((chunk as any)?.choices?.[0]?.delta?.content || "") as string;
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
export const dynamic = "force-static";
export const revalidate = 0;

