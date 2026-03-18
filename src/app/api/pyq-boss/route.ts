import { NextResponse } from "next/server";
import Groq from "groq-sdk";

export const runtime = "nodejs";

const SYSTEM_PROMPT =
  "You are J.A.R.V.I.S., elite CBSE aide for Neel (2027 boards). Generate hard, board-level CBSE Class 12 questions only. No answers, no hints.";

export async function POST(req: Request) {
  const { chapter = "Biology" } = await req.json().catch(() => ({}));

  const groqKey = process.env.NEXT_PUBLIC_GROQ_API_KEY;
  if (!groqKey) {
    return NextResponse.json(
      {
        demo: true,
        content:
          "1) Demo Q1 on " +
          chapter +
          "\n2) Demo Q2\n3) Demo Q3",
      },
      { status: 200 }
    );
  }

  const groq = new Groq({ apiKey: groqKey });

  const stream = await groq.chat.completions.create({
    model: process.env.GROQ_MODEL || "llama-3.1-8b-instant",
    stream: true,
    temperature: 0.35,
    messages: [
      { role: "system", content: SYSTEM_PROMPT },
      {
        role: "user",
        content: `Generate 3 hard, 5-mark CBSE board-level questions for the chapter: ${chapter}. Do not provide answers.`,
      },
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
export const dynamic = "force-static";
export const revalidate = 0;

