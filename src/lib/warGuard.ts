import { AppRouterInstance } from "next/dist/shared/lib/app-router-context.shared-runtime";

export async function checkWarRoom(router: AppRouterInstance) {
  try {
    const res = await fetch("/api/war-state", { cache: "no-store" });
    const data = await res.json();
    if (data.isSunday && !data.weekly_sync_complete) {
      router.replace("/war-room");
    }
  } catch {
    // ignore
  }
}
