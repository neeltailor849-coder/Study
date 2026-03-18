const fs = require("fs");
const path = require("path");
const { createClient } = require("@supabase/supabase-js");

// Load .env.local if present
const envPath = path.resolve(process.cwd(), ".env.local");
if (fs.existsSync(envPath)) {
  require("dotenv").config({ path: envPath });
}

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!url || !serviceKey || url.includes("your-project.supabase.co")) {
  console.error("Supabase env vars missing; aborting seed.");
  process.exit(0);
}

const supabase = createClient(url, serviceKey);

const TODAY = "2026-03-17";

function buildSeed() {
  const seed = [];
  const start = new Date("2026-03-01");
  const end = new Date(TODAY);
  for (let d = new Date(start); d <= end; d.setDate(d.getDate() + 1)) {
    const iso = d.toISOString().slice(0, 10);
    if (iso <= "2026-03-08") seed.push({ date: iso, status: "Holiday" });
    else if (iso === "2026-03-09") seed.push({ date: iso, status: "Absent" });
    else if (iso === "2026-03-17") seed.push({ date: iso, status: "Absent" });
    else seed.push({ date: iso, status: "Present" });
  }
  return seed;
}

async function run() {
  const rows = buildSeed();
  const { error } = await supabase.from("attendance").upsert(rows, { onConflict: "date" });
  if (error) {
    console.error("Seed failed:", error.message);
    process.exit(1);
  }
  console.log(`Seeded ${rows.length} rows into attendance.`);
  process.exit(0);
}

run();
