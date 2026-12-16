import { Link } from "react-router-dom";
import { ArrowRight, IndianRupee, Package, Percent, ShieldCheck, Store, Users } from "lucide-react";
import { useStore } from "@/store/AppStore";
import { isActive, monthlySeries } from "@/store/selectors";
import { PageHeader, StatCard, StatusBadge } from "@/components/shared/bits";
import { RankBars, TrendArea, TrendBars } from "@/components/shared/charts";
import { ProjectImage } from "@/components/shared/ProjectImage";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { formatDate, formatINR } from "@/lib/utils";

export default function AdminDashboard() {
  const s = useStore();
  const valid = s.orders.filter((o) => o.status !== "Cancelled");
  const gmv = valid.reduce((a, o) => a + o.total, 0);
  const commission = valid.reduce((a, o) => a + o.commission, 0);
  const series = monthlySeries(s.orders, 6);
  const pending = s.projects.filter((p) => p.approvalStatus === "Pending");
  const statuses = ["Placed", "Confirmed", "In Progress", "Shipped", "Ready for Pickup", "Delivered", "Picked Up", "Cancelled"];
  const recent = [...s.orders].sort((a, b) => b.createdAt.localeCompare(a.createdAt)).slice(0, 6);

  return (
    <div>
      <PageHeader title="Admin dashboard" subtitle="Live figures computed from the demo data in this browser." />
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-3 xl:grid-cols-6">
        <StatCard icon={IndianRupee} label="Gross sales (GMV)" value={formatINR(gmv)} hint={`${valid.length} orders`} tone="violet" to="/admin/reports" />
        <StatCard icon={Percent} label="Commission earned" value={formatINR(commission)} hint={`Current rate ${s.settings.commissionRate}%`} tone="emerald" to="/admin/commission" />
        <StatCard icon={Package} label="Active orders" value={s.orders.filter(isActive).length} hint={`${s.orders.filter((o) => o.status === "Placed").length} new`} tone="blue" to="/admin/orders" />
        <StatCard icon={ShieldCheck} label="Pending approvals" value={pending.length} hint="Projects to review" tone="amber" to="/admin/approvals" />
        <StatCard icon={Users} label="Customers" value={s.customers.length} hint={`${s.customers.filter((c) => c.status === "Blocked").length} blocked`} tone="pink" to="/admin/customers" />
        <StatCard icon={Store} label="Creators" value={s.creators.length} hint={`${s.creators.filter((c) => c.verified).length} verified`} tone="blue" to="/admin/creators" />
      </div>

      <div className="mt-5 grid gap-5 lg:grid-cols-2">
        <Card>
          <CardHeader><CardTitle>Gross sales, last 6 months</CardTitle><CardDescription>Order totals by order date, excluding cancelled</CardDescription></CardHeader>
          <CardContent><TrendArea data={series} dataKey="revenue" /></CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle>Orders per month</CardTitle><CardDescription>Count of non-cancelled orders</CardDescription></CardHeader>
          <CardContent><TrendBars data={series} dataKey="orders" /></CardContent>
        </Card>
      </div>

      <div className="mt-5 grid gap-5 lg:grid-cols-[1fr_1.3fr]">
        <Card>
          <CardHeader><CardTitle>Orders by status</CardTitle></CardHeader>
          <CardContent>
            <RankBars money={false} rows={statuses.map((st) => ({ label: st, value: s.orders.filter((o) => o.status === st).length })).filter((r) => r.value > 0)} />
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex-row items-center justify-between">
            <CardTitle>Awaiting approval</CardTitle>
            <Link to="/admin/approvals" className="flex items-center gap-1 text-sm font-semibold text-primary">Review <ArrowRight className="size-4" /></Link>
          </CardHeader>
          <CardContent className="grid gap-2">
            {pending.slice(0, 4).map((p) => (
              <Link key={p.id} to="/admin/approvals" className="flex items-center gap-3 rounded-xl border p-2.5 hover:bg-muted/50">
                <span className="size-11 shrink-0 overflow-hidden rounded-lg"><ProjectImage image={p.image} categoryId={p.categoryId} size="sm" /></span>
                <span className="min-w-0 flex-1"><span className="line-clamp-1 text-sm font-semibold">{p.name}</span><span className="text-xs text-muted-foreground">{s.creators.find((c) => c.id === p.creatorId)?.studio} · {formatINR(p.price)}</span></span>
                <StatusBadge status="Pending" />
              </Link>
            ))}
            {!pending.length && <p className="text-sm text-muted-foreground">All caught up — no projects waiting.</p>}
          </CardContent>
        </Card>
      </div>

      <Card className="mt-5">
        <CardHeader className="flex-row items-center justify-between">
          <CardTitle>Recent orders</CardTitle>
          <Button size="sm" variant="ghost" asChild><Link to="/admin/orders">All orders <ArrowRight /></Link></Button>
        </CardHeader>
        <CardContent className="grid gap-2">
          {recent.map((o) => (
            <Link key={o.id} to={`/admin/orders/${o.id}`} className="flex items-center gap-3 rounded-xl border p-3 hover:bg-muted/50">
              <span className="min-w-0 flex-1">
                <span className="block text-sm font-bold">{o.id} <span className="font-normal text-muted-foreground">· {s.customers.find((c) => c.id === o.customerId)?.name} → {s.creators.find((c) => c.id === o.creatorId)?.studio}</span></span>
                <span className="text-xs text-muted-foreground">{formatDate(o.createdAt)} · {o.paymentMethod} · {o.deliveryMethod}</span>
              </span>
              <span className="text-right"><span className="block text-sm font-bold">{formatINR(o.total)}</span><StatusBadge status={o.status} /></span>
            </Link>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}
