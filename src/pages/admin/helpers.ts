import type { AppState } from "@/store/AppStore";

/** Category id for every order line (custom lines resolve through their request). */
export function lineCategory(s: AppState, item: { projectId?: string; custom?: { requestId: string } }) {
  if (item.projectId) return s.projects.find((p) => p.id === item.projectId)?.categoryId;
  if (item.custom) return s.requests.find((r) => r.id === item.custom!.requestId)?.categoryId;
  return undefined;
}

export function revenueBy<K extends string>(s: AppState, keyOf: (o: AppState["orders"][number], item: AppState["orders"][number]["items"][number]) => K | undefined) {
  const map = new Map<K, number>();
  for (const o of s.orders) {
    if (o.status === "Cancelled") continue;
    for (const it of o.items) {
      const k = keyOf(o, it);
      if (!k) continue;
      map.set(k, (map.get(k) ?? 0) + it.price * it.qty);
    }
  }
  return [...map.entries()].sort((a, b) => b[1] - a[1]);
}
