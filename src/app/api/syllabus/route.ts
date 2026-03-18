import { NextResponse } from "next/server";
import { getServiceSupabase } from "@/lib/supabaseServer";

export const runtime = "nodejs";

const defaultTopics = [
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

export async function GET() {
  const supabase = getServiceSupabase();
  if (!supabase) {
    return NextResponse.json({
      demo: true,
      topics: defaultTopics.map((t) => ({ topic_name: t, status: "Pending", subject: "Physics" })),
    });
  }

  const { data, error } = await supabase
    .from("syllabus_tracker")
    .select("topic_id, topic_name, status, subject")
    .eq("subject", "Physics")
    .order("created_at", { ascending: true });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  // Auto-seed if empty
  if (!data || data.length === 0) {
    const rows = defaultTopics.map((t) => ({
      subject: "Physics",
      topic_name: t,
      status: "Pending",
    }));
    await supabase.from("syllabus_tracker").insert(rows);
    return NextResponse.json({
      topics: rows.map((r, idx) => ({ ...r, topic_id: `seed-${idx}` })),
    });
  }

  return NextResponse.json({ topics: data });
}
export const dynamic = "force-static";
export const revalidate = 0;

