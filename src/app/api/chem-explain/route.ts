import { NextResponse } from "next/server";

export const runtime = "nodejs"; // streaming

const SYSTEM_PROMPT =
  "You are an elite CBSE Class 12 Chemistry tutor. Explain the user's requested topic strictly following the CBSE syllabus. Include one vivid, concise analogy (you may use Minecraft if helpful). Conclude with exactly 3 board-level practice questions and provide concise answers for those questions.";

const OPENROUTER_MODEL =
  process.env.OPENROUTER_MODEL ||
  "perplexity/llama-3.1-sonar-large-128k-online"; // strong web-aware model

const GROQ_MODEL = process.env.GROQ_MODEL || "llama-3.1-8b-instant";

async function callGroq(topic: string) {
  const apiKey = process.env.NEXT_PUBLIC_GROQ_API_KEY;
  if (!apiKey) return null;

  const body = {
    model: GROQ_MODEL,
    stream: true,
    messages: [
      { role: "system", content: SYSTEM_PROMPT },
      {
        role: "user",
        content: `Topic: ${topic}\nInclude one engaging analogy. End with 3 board-level practice questions + concise answers (PYQ style).`,
      },
    ],
  };

  const upstream = await fetch("https://api.groq.com/openai/v1/chat/completions", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
    },
    cache: "no-store",
    body: JSON.stringify(body),
  });

  if (!upstream.ok || !upstream.body) {
    const text = await upstream.text();
    throw new Error(`Groq ${upstream.status}: ${text || upstream.statusText}`);
  }

  return upstream;
}

async function callOpenRouter(topic: string) {
  const apiKey = process.env.OPENROUTER_API_KEY;
  if (!apiKey) return null;

  const body = {
    model: OPENROUTER_MODEL,
    stream: true,
    messages: [
      { role: "system", content: SYSTEM_PROMPT },
      {
        role: "user",
        content: `Topic: ${topic}\nRequirements: 1) Align with CBSE Class 12 NCERT. 2) Use a single engaging analogy (Minecraft allowed). 3) End with 3 board-level practice Qs AND their concise answers (PYQ style).`,
      },
    ],
  };

  const upstream = await fetch("https://openrouter.ai/api/v1/chat/completions", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
      "HTTP-Referer": "https://localhost",
      "X-Title": "CBSE Study Hub",
    },
    cache: "no-store",
    body: JSON.stringify(body),
  });

  if (!upstream.ok || !upstream.body) {
    const text = await upstream.text();
    throw new Error(text || upstream.statusText);
  }

  return upstream;
}

async function callOllama(topic: string) {
  const baseUrl = process.env.OLLAMA_BASE_URL || "http://localhost:11434";
  const apiKey = process.env.OLLAMA_API_KEY;
  if (!apiKey) return null;

  const body = {
    model: process.env.OLLAMA_MODEL || "llama3",
    stream: true,
    messages: [
      { role: "system", content: SYSTEM_PROMPT },
      {
        role: "user",
        content: `Topic: ${topic}\nFormat: title line, concise explanation, one analogy, 'Practice' heading, 3 numbered Qs with answers.`,
      },
    ],
  };

  const upstream = await fetch(`${baseUrl}/api/chat`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
    },
    cache: "no-store",
    body: JSON.stringify(body),
  });

  if (!upstream.ok || !upstream.body) {
    const text = await upstream.text();
    throw new Error(text || upstream.statusText);
  }

  return upstream;
}

export async function POST(req: Request) {
  try {
    const { topic } = await req.json();
    if (!topic || typeof topic !== "string") {
      return NextResponse.json({ error: "Topic is required" }, { status: 400 });
    }

    let upstream: Response | null = null;
    let lastError: string | null = null;

    // Prefer Groq (fast), then OpenRouter (web-aware), then Ollama (local)
    if (!upstream) {
      upstream = await callGroq(topic).catch((e) => {
        lastError = `Groq: ${(e as Error).message}`;
        console.error("Groq error:", e);
        return null;
      });
    }

    if (!upstream) {
      upstream = await callOpenRouter(topic).catch((e) => {
        lastError = `OpenRouter: ${(e as Error).message}`;
        console.error("OpenRouter error:", e);
        return null;
      });
    }

    if (!upstream) {
      upstream = await callOllama(topic).catch((e) => {
        lastError = `Ollama: ${(e as Error).message}`;
        console.error("Ollama error:", e);
        return null;
      });
    }

    if (!upstream || !upstream.body) {
      return NextResponse.json(
        {
          error:
            "No AI backend available (check API keys and URLs)" +
            (lastError ? ` | Last error: ${lastError}` : ""),
        },
        { status: 502 }
      );
    }

    const readable = new ReadableStream({
      async start(controller) {
        const reader = upstream!.body!.getReader();
        const decoder = new TextDecoder();
        const encoder = new TextEncoder();
        try {
          while (true) {
            const { done, value } = await reader.read();
            if (done) break;
            const chunk = decoder.decode(value, { stream: true });
            controller.enqueue(encoder.encode(chunk));
          }
        } catch (err) {
          controller.error(err);
        } finally {
          controller.close();
          reader.releaseLock();
        }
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
  } catch (error: unknown) {
    console.error(error);
    return NextResponse.json(
      { error: "Failed to generate explanation" },
      { status: 500 }
    );
  }
}
export const dynamic = "force-static";
export const revalidate = 0;

