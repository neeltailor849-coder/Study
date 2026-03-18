import { NextResponse } from "next/server";
import Groq from "groq-sdk";
import { getServiceSupabase } from "@/lib/supabaseServer";
import { getIsoWeek } from "@/lib/week";

export const runtime = "nodejs";

const SUCCESS_PROMPT =
  "You are J.A.R.V.I.S., slightly sarcastic but supportive. User has logged work. Style: Best friend, supportive, hype-man.";
const FAILURE_PROMPT =
  "You are J.A.R.V.I.S., slightly sarcastic. User has zero logs after 6 PM. Style: Savage, clinical, zero-mercy roast about their 2027 boards.";
const NEUTRAL_PROMPT =
  "UNIT STANDING BY. AWAITING DATA INPUT... Keep it terse, diamond-blue, and give a small nudge to log one focused block.";

type Status = "success" | "failure" | "neutral";

export async function GET() {
  const supabase = getServiceSupabase();
  const today = new Date().toISOString().slice(0, 10); // UTC date
  let rows = 0;
  let todayStatus: string | null = null;
  let tuitionEnd: string | null = null;

  const userId = "default-user";

  if (supabase) {
    const { data, error } = await supabase
      .from("xp_tracker")
      .select("xp_earned, created_at, user_id")
      .eq("user_id", userId)
      .gte("created_at", `${today}T00:00:00Z`)
      .lte("created_at", `${today}T23:59:59Z`);
    if (!error && data) {
      rows = data.length;
    }

    const { week, year } = getIsoWeek();
    const dayName = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"][new Date().getDay()];
    const sched = await supabase
      .from("weekly_schedule")
      .select("status, tuition_end")
      .eq("week_number", week)
      .eq("year", year)
      .eq("day_name", dayName)
      .maybeSingle();
    if (sched.data) {
      todayStatus = sched.data.status;
      tuitionEnd = sched.data.tuition_end;
    }
  } else {
    rows = 0;
  }

  const hour = new Date().getHours();
  const now = new Date();
  const study_status = rows > 0;
  let status: Status = "neutral";
  let prompt = NEUTRAL_PROMPT;
  let accent = "#0a84ff";
  const isTuitionToday = todayStatus?.toLowerCase().includes("tuition");
  let roastAllowed = true;

  if (isTuitionToday && tuitionEnd) {
    const [h, m] = tuitionEnd.split(":").map(Number);
    const end = new Date();
    end.setHours(h ?? 0, m ?? 0, 0, 0);
    end.setHours(end.getHours() + 1);
    if (now < end) roastAllowed = false;
  }

  if (study_status) {
    status = "success";
    prompt = SUCCESS_PROMPT;
    accent = "#55FF55";
  } else if (!study_status && hour >= 18 && roastAllowed) {
    status = "failure";
    prompt = FAILURE_PROMPT;
    accent = "#FF0000";
  }

  const groqKey = process.env.NEXT_PUBLIC_GROQ_API_KEY;
  if (!groqKey) {
    const demo = status === "success"
      ? "Demo pep talk: you're smashing it today—keep stacking wins!"
      : status === "failure"
        ? "Demo roast: you're ghosting your goals. Move. Now."
        : "UNIT STANDING BY. AWAITING DATA INPUT...";
    return NextResponse.json({
      demo: true,
      study_status,
      status,
      accent,
      content: demo,
    });
  }

  const groq = new Groq({ apiKey: groqKey });

  const stream = await groq.chat.completions.create({
    model: process.env.GROQ_MODEL || "llama-3.1-8b-instant",
    stream: true,
    temperature: status === "failure" ? 0.7 : 0.5,
    messages: [
      { role: "system", content: "Keep it brief and punchy." },
      { role: "user", content: prompt },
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
      "X-Truth-Status": status,
      "X-Truth-Accent": accent,
      "X-Truth-XP": rows.toString(),
    },
  });
}
export const dynamic = "force-static";
export const revalidate = 0;

