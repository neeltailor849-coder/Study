export async function getMission(): Promise<string | null> {
  try {
    const res = await fetch("/api/weekly-schedule", { cache: "no-store" });
    const data = await res.json();
    const today = new Date();
    const dayName = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"][today.getDay()];
    const entry = data.schedule?.find((s: any) => s.day_name === dayName);
    if (!entry) return null;
    const time = entry.tuition_start ? ` @ ${entry.tuition_start}` : "";
    return `TODAY: ${entry.status.toUpperCase()}${time}`;
  } catch {
    return null;
  }
}
