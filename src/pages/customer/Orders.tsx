import * as React from "react";
import { Link } from "react-router-dom";
import { ChevronRight, Package, Store, Truck } from "lucide-react";
import { useStore } from "@/store/AppStore";
import { isActive, isCompleted } from "@/store/selectors";
import { ProjectImage } from "@/components/shared/ProjectImage";
import { EmptyState, PageHeader, StatusBadge } from "@/components/shared/bits";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { formatDate, formatINR } from "@/lib/utils";

export default function Orders() {
  const s = useStore();
  const [tab, setTab] = React.useState("active");
  const mine = s.orders.filter((o) => o.customerId === s.currentCustomerId).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  const list = tab === "active" ? mine.filter(isActive) : tab === "done" ? mine.filter(isCompleted) : mine.filter((o) => o.status === "Cancelled");

  return (
    <div>
      <PageHeader title="My orders" subtitle={`${mine.length} orders placed`} back="/account" />
      <Tabs value={tab} onValueChange={setTab}>
        <TabsList className="mb-4 max-w-md">
          <TabsTrigger value="active">Active ({mine.filter(isActive).length})</TabsTrigger>
          <TabsTrigger value="done">Completed ({mine.filter(isCompleted).length})</TabsTrigger>
          <TabsTrigger value="cancelled">Cancelled</TabsTrigger>
        </TabsList>
      </Tabs>
      {list.length ? (
        <div className="grid gap-3 md:grid-cols-2">
          {list.map((o) => {
            const creator = s.creators.find((c) => c.id === o.creatorId);
            const first = o.items[0]!;
            const proj = first.projectId ? s.projects.find((p) => p.id === first.projectId) : undefined;
            return (
              <Link key={o.id} to={`/orders/${o.id}`} className="flex gap-3 rounded-2xl border bg-white p-3.5 transition hover:shadow-[var(--shadow-lift)]">
                <span className="size-16 shrink-0 overflow-hidden rounded-xl"><ProjectImage image={first.image} categoryId={proj?.categoryId} size="sm" /></span>
                <span className="min-w-0 flex-1">
                  <span className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold text-muted-foreground">{o.id}{o.type === "Custom" && " · Custom"}</span>
                    <StatusBadge status={o.status} />
                  </span>
                  <span className="mt-0.5 line-clamp-1 block text-sm font-bold">{first.name}{o.items.length > 1 && ` + ${o.items.length - 1} more`}</span>
                  <span className="mt-1 flex items-center gap-1.5 text-xs text-muted-foreground">
                    {o.deliveryMethod === "Courier" ? <Truck className="size-3.5" /> : <Store className="size-3.5" />}
                    {creator?.studio} · {formatDate(o.createdAt)}
                  </span>
                  <span className="mt-1 block text-sm font-extrabold">{formatINR(o.total)}</span>
                </span>
                <ChevronRight className="size-5 self-center text-muted-foreground" />
              </Link>
            );
          })}
        </div>
      ) : (
        <EmptyState icon={Package} title="No orders here" text="Orders you place will appear here with live status." action={<Button asChild><Link to="/catalogue">Shop projects</Link></Button>} />
      )}
    </div>
  );
}
