import { NextResponse } from "next/server";
import Groq from "groq-sdk";

export const runtime = "nodejs";

const SYSTEM_PROMPT =
  "You are J.A.R.V.I.S., acting as a strict CBSE Class 12 examiner for Neel (2027 boards). Score out of 10, then list 2-3 bullet critiques. Be concise.";

export async function POST(req: Request) {
  const { chapter = "Chapter", questions = "", answers = "" } = await req.json().catch(() => ({}));

  const groqKey = process.env.NEXT_PUBLIC_GROQ_API_KEY;
  if (!groqKey) {
    return NextResponse.json(
      {
        demo: true,
        content: "Score: 7/10\n- Demo critique 1\n- Demo critique 2",
      },
      { status: 200 }
    );
  }

  const groq = new Groq({ apiKey: groqKey });

  const stream = await groq.chat.completions.create({
    model: process.env.GROQ_MODEL || "llama-3.1-8b-instant",
    stream: true,
    temperature: 0.2,
    messages: [
      { role: "system", content: SYSTEM_PROMPT },
      {
        role: "user",
        content: `Chapter: ${chapter}\nQuestions:\n${questions}\nAnswers:\n${answers}\nScore out of 10 then concise critiques.`,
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

