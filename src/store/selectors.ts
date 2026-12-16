import type { Order, OrderStatus, Project } from "@/data/types";
import type { AppState } from "./AppStore";

export const isCompleted = (o: Order) => o.status === "Delivered" || o.status === "Picked Up";
export const isActive = (o: Order) => !isCompleted(o) && o.status !== "Cancelled";

export const visibleProjects = (s: AppState) => {
  const activeCats = new Set(s.categories.filter((c) => c.active).map((c) => c.id));
  const activeCreators = new Set(s.creators.filter((c) => c.status === "Active").map((c) => c.id));
  return s.projects.filter((p) => p.approvalStatus === "Approved" && activeCats.has(p.categoryId) && activeCreators.has(p.creatorId));
};

export const cartLines = (s: AppState) =>
  s.cart
    .map((c) => ({ ...c, project: s.projects.find((p) => p.id === c.projectId) }))
    .filter((l): l is typeof l & { project: Project } => Boolean(l.project));

export const cartTotals = (s: AppState, method: "Courier" | "Pickup" = "Courier") => {
  const lines = cartLines(s);
  const subtotal = lines.reduce((a, l) => a + l.project.price * l.qty, 0);
  const mrpTotal = lines.reduce((a, l) => a + (l.project.mrp ?? l.project.price) * l.qty, 0);
  // Orders are split per creator, so courier fee applies per creator shipment below the free-delivery threshold.
  const byCreator = new Map<string, number>();
  for (const l of lines) byCreator.set(l.project.creatorId, (byCreator.get(l.project.creatorId) ?? 0) + l.project.price * l.qty);
  const creators = byCreator.size;
  const deliveryFee =
    method === "Courier" ? [...byCreator.values()].reduce((a, v) => a + (v < s.settings.freeCourierAbove ? s.settings.courierFee : 0), 0) : 0;
  return { lines, subtotal, mrpTotal, savings: mrpTotal - subtotal, deliveryFee, total: subtotal + deliveryFee, count: lines.reduce((a, l) => a + l.qty, 0), creators };
};

export const creatorFinance = (s: AppState, creatorId: string) => {
  const orders = s.orders.filter((o) => o.creatorId === creatorId);
  const earned = orders.filter(isCompleted).reduce((a, o) => a + o.creatorEarning, 0);
  const pending = orders.filter(isActive).reduce((a, o) => a + o.creatorEarning, 0);
  const payouts = s.payouts.filter((p) => p.creatorId === creatorId);
  const paidOut = payouts.filter((p) => p.status === "Paid").reduce((a, p) => a + p.amount, 0);
  const inFlight = payouts.filter((p) => p.status !== "Paid").reduce((a, p) => a + p.amount, 0);
  return { orders, earned, pending, paidOut, inFlight, available: Math.max(0, earned - paidOut - inFlight), payouts };
};

/** Revenue grouped by the last N months (by order date), excluding cancelled orders. */
export const monthlySeries = (orders: Order[], months = 6) => {
  const now = new Date();
  const buckets = Array.from({ length: months }, (_, i) => {
    const d = new Date(now.getFullYear(), now.getMonth() - (months - 1 - i), 1);
    return { key: `${d.getFullYear()}-${d.getMonth()}`, month: d.toLocaleDateString("en-IN", { month: "short" }), revenue: 0, orders: 0, commission: 0, earning: 0 };
  });
  for (const o of orders) {
    if (o.status === "Cancelled") continue;
    const d = new Date(o.createdAt);
    const b = buckets.find((x) => x.key === `${d.getFullYear()}-${d.getMonth()}`);
    if (!b) continue;
    b.revenue += o.total;
    b.orders += 1;
    b.commission += o.commission;
    b.earning += o.creatorEarning;
  }
  return buckets;
};

export const nextStatuses = (o: Order) => {
  const flow: OrderStatus[] =
    o.deliveryMethod === "Courier"
      ? ["Placed", "Confirmed", "In Progress", "Shipped", "Delivered"]
      : ["Placed", "Confirmed", "In Progress", "Ready for Pickup", "Picked Up"];
  const idx = flow.indexOf(o.status);
  return { flow, idx, next: idx >= 0 && idx < flow.length - 1 ? flow[idx + 1] : undefined };
};
