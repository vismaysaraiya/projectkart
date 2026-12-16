import { Link } from "react-router-dom";
import { ArrowRight, Boxes, ChevronRight, Inbox, Package, Plus, ShieldAlert, Wallet, Star } from "lucide-react";
import { useStore } from "@/store/AppStore";
import { creatorFinance, isActive, monthlySeries } from "@/store/selectors";
import { PageHeader, StatCard, StatusBadge } from "@/components/shared/bits";
import { TrendArea } from "@/components/shared/charts";
import { ProjectImage } from "@/components/shared/ProjectImage";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { formatDate, formatINR } from "@/lib/utils";

export default function CreatorDashboard() {
  const s = useStore();
  const me = s.creators.find((c) => c.id === s.currentCreatorId)!;
  const fin = creatorFinance(s, me.id);
  const myProjects = s.projects.filter((p) => p.creatorId === me.id);
  const live = myProjects.filter((p) => p.approvalStatus === "Approved").length;
  const pendingApproval = myProjects.filter((p) => p.approvalStatus === "Pending").length;
  const active = fin.orders.filter(isActive);
  const toConfirm = fin.orders.filter((o) => o.status === "Placed");
  const openReqs = s.requests.filter((r) => r.status === "Open" && !s.quotations.some((q) => q.requestId === r.id && q.creatorId === me.id));
  const series = monthlySeries(fin.orders, 6);
  const thisMonth = series[series.length - 1]!.earning;
  const recent = [...fin.orders].sort((a, b) => b.createdAt.localeCompare(a.createdAt)).slice(0, 5);
  const top = [...myProjects].filter((p) => p.approvalStatus === "Approved").sort((a, b) => b.sold - a.sold).slice(0, 4);

  const todo = [
    toConfirm.length > 0 && { to: "/creator/orders", icon: Package, text: `${toConfirm.length} new order${toConfirm.length > 1 ? "s" : ""} to confirm`, tone: "bg-blue-50 text-blue-800" },
    openReqs.length > 0 && { to: "/creator/requests", icon: Inbox, text: `${openReqs.length} custom request${openReqs.length > 1 ? "s" : ""} waiting for your quote`, tone: "bg-violet-50 text-violet-800" },
    pendingApproval > 0 && { to: "/creator/listings", icon: ShieldAlert, text: `${pendingApproval} listing${pendingApproval > 1 ? "s" : ""} awaiting admin approval`, tone: "bg-amber-50 text-amber-900" },
  ].filter(Boolean) as { to: string; icon: typeof Package; text: string; tone: string }[];

  return (
    <div>
      <PageHeader
        title={`Hello, ${me.name.split(" ")[0]}`}
        subtitle={`${me.studio} · ${me.city}`}
        action={<Button size="sm" asChild><Link to="/creator/listings/new"><Plus /> Add project</Link></Button>}
      />
      {todo.length > 0 && (
        <div className="mb-5 grid gap-2">
          {todo.map((t) => (
            <Link key={t.to + t.text} to={t.to} className={`flex items-center gap-3 rounded-2xl p-3 text-sm font-semibold ${t.tone}`}>
              <t.icon className="size-5 shrink-0" /> <span className="flex-1">{t.text}</span> <ChevronRight className="size-4" />
            </Link>
          ))}
        </div>
      )}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatCard icon={Wallet} label="Available to withdraw" value={formatINR(fin.available)} hint={fin.inFlight ? `${formatINR(fin.inFlight)} payout in progress` : "After platform commission"} tone="emerald" to="/creator/earnings" />
        <StatCard icon={Star} label="Earned this month" value={formatINR(thisMonth)} hint={`${formatINR(fin.pending)} in active orders`} tone="violet" />
        <StatCard icon={Package} label="Active orders" value={active.length} hint={`${toConfirm.length} new`} tone="blue" to="/creator/orders" />
        <StatCard icon={Boxes} label="Live listings" value={live} hint={pendingApproval ? `${pendingApproval} pending approval` : "All approved"} tone="amber" to="/creator/listings" />
      </div>

      <div className="mt-5 grid gap-5 lg:grid-cols-[1.5fr_1fr]">
        <Card>
          <CardHeader>
            <CardTitle>Earnings, last 6 months</CardTitle>
            <CardDescription>Your share after {s.settings.commissionRate}% commission, by order date</CardDescription>
          </CardHeader>
          <CardContent><TrendArea data={series} dataKey="earning" /></CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle>Best sellers</CardTitle></CardHeader>
          <CardContent className="grid gap-3">
            {top.map((p) => (
              <Link key={p.id} to={`/creator/listings/${p.id}/edit`} className="flex items-center gap-3">
                <span className="size-11 shrink-0 overflow-hidden rounded-lg"><ProjectImage image={p.image} categoryId={p.categoryId} size="sm" /></span>
                <span className="min-w-0 flex-1"><span className="line-clamp-1 text-sm font-semibold">{p.name}</span><span className="text-xs text-muted-foreground">{p.sold} sold · {formatINR(p.price)}</span></span>
              </Link>
            ))}
            {!top.length && <p className="text-sm text-muted-foreground">No live listings yet.</p>}
          </CardContent>
        </Card>
      </div>

      <Card className="mt-5">
        <CardHeader className="flex-row items-center justify-between">
          <CardTitle>Recent orders</CardTitle>
          <Link to="/creator/orders" className="flex items-center gap-1 text-sm font-semibold text-primary">All orders <ArrowRight className="size-4" /></Link>
        </CardHeader>
        <CardContent className="grid gap-2">
          {recent.map((o) => (
            <Link key={o.id} to={`/creator/orders/${o.id}`} className="flex items-center gap-3 rounded-xl border p-3 hover:bg-muted/50">
              <span className="min-w-0 flex-1">
                <span className="block text-sm font-bold">{o.id} <span className="font-normal text-muted-foreground">· {s.customers.find((c) => c.id === o.customerId)?.name}</span></span>
                <span className="line-clamp-1 text-xs text-muted-foreground">{o.items.map((i) => i.name).join(", ")} · {formatDate(o.createdAt)}</span>
              </span>
              <span className="text-right"><span className="block text-sm font-bold">{formatINR(o.creatorEarning)}</span><StatusBadge status={o.status} /></span>
            </Link>
          ))}
          {!recent.length && <p className="text-sm text-muted-foreground">No orders yet.</p>}
        </CardContent>
      </Card>
    </div>
  );
}
