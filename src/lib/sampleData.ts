export const fallbackTests = [
  { id: "demo-1", title: "Rotational Motion quiz", score: 17, total: 25, test_date: "2026-02-18" },
  { id: "demo-2", title: "Electric Charges mock", score: 21, total: 30, test_date: "2026-02-25" },
];

export const fallbackSyllabus = [
  { id: "syll-1", topic: "Electrostatics & Gauss Law", status: "in-progress" },
  { id: "syll-2", topic: "Current Electricity", status: "done" },
  { id: "syll-3", topic: "Magnetism & Matter", status: "not-started" },
];

export const fallbackNotes = [
  {
    id: "note-1",
    title: "Series LCR circuit - phasor",
    url: "https://images.unsplash.com/photo-1520607162513-77705c0f0d4a?auto=format&fit=crop&w=900&q=80",
  },
  {
    id: "note-2",
    title: "Gravitation cheat sheet",
    url: "https://images.unsplash.com/photo-1451187580459-43490279c0fa?auto=format&fit=crop&w=900&q=80",
  },
];

export const fallbackStreak = {
  current_streak: 3,
  last_activity: new Date().toISOString(),
};

export const fallbackAttendance = {
  total_days: 180,
  attended_days: 152,
};

export const fallbackStudyHours = Array.from({ length: 14 }).map((_, idx) => {
  const date = new Date();
  date.setDate(date.getDate() - (13 - idx));
  const hours = 2 + Math.max(0, 4 - Math.abs(7 - idx)); // small bump mid-series
  return { date: date.toISOString().slice(0, 10), hours };
});
