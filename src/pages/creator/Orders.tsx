import * as React from "react";
import { Link } from "react-router-dom";
import { ChevronRight, Package, Store, Truck } from "lucide-react";
import { useActions, useStore } from "@/store/AppStore";
import { isCompleted, nextStatuses } from "@/store/selectors";
import { EmptyState, PageHeader, StatusBadge } from "@/components/shared/bits";
import { Button } from "@/components/ui/button";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useToast } from "@/components/ui/toast";
import { formatDate, formatINR } from "@/lib/utils";

export default function CreatorOrders() {
  const s = useStore();
  const a = useActions();
  const toast = useToast();
  const [tab, setTab] = React.useState("new");
  const mine = s.orders.filter((o) => o.creatorId === s.currentCreatorId).sort((x, y) => y.createdAt.localeCompare(x.createdAt));
  const groups = {
    new: mine.filter((o) => o.status === "Placed"),
    progress: mine.filter((o) => ["Confirmed", "In Progress", "Shipped", "Ready for Pickup"].includes(o.status)),
    done: mine.filter(isCompleted),
    cancelled: mine.filter((o) => o.status === "Cancelled"),
  };
  const list = groups[tab as keyof typeof groups];

  return (
    <div>
      <PageHeader title="Orders" subtitle={`${mine.length} total · ${groups.new.length + groups.progress.length} open`} />
      <Tabs value={tab} onValueChange={setTab}>
        <TabsList className="mb-4 max-w-xl">
          <TabsTrigger value="new">New ({groups.new.length})</TabsTrigger>
          <TabsTrigger value="progress">In progress ({groups.progress.length})</TabsTrigger>
          <TabsTrigger value="done">Completed ({groups.done.length})</TabsTrigger>
          <TabsTrigger value="cancelled">Cancelled</TabsTrigger>
        </TabsList>
      </Tabs>
      {list.length ? (
        <div className="grid gap-3">
          {list.map((o) => {
            const { next } = nextStatuses(o);
            const cust = s.customers.find((c) => c.id === o.customerId);
            return (
              <div key={o.id} className="rounded-2xl border bg-white p-4">
                <Link to={`/creator/orders/${o.id}`} className="flex items-start gap-3">
                  <span className="min-w-0 flex-1">
                    <span className="flex flex-wrap items-center gap-2">
                      <span className="text-sm font-bold">{o.id}</span>
                      <StatusBadge status={o.status} />
                      {o.type === "Custom" && <StatusBadge status="Custom" className="bg-pink-100 text-pink-800" />}
                    </span>
                    <span className="mt-1 line-clamp-1 block text-sm">{o.items.map((i) => `${i.name} × ${i.qty}`).join(", ")}</span>
                    <span className="mt-1 flex flex-wrap items-center gap-x-3 text-xs text-muted-foreground">
                      <span>{cust?.name} · {cust?.city}</span>
                      <span className="flex items-center gap-1">{o.deliveryMethod === "Courier" ? <Truck className="size-3" /> : <Store className="size-3" />}{o.deliveryMethod}</span>
                      <span>Due {formatDate(o.expectedBy)}</span>
                    </span>
                  </span>
                  <span className="text-right">
                    <span className="block text-sm font-extrabold">{formatINR(o.creatorEarning)}</span>
                    <span className="text-[11px] text-muted-foreground">your earning</span>
                  </span>
                  <ChevronRight className="hidden size-5 self-center text-muted-foreground sm:block" />
                </Link>
                {next && o.status !== "Cancelled" && (
                  <div className="mt-3 flex gap-2 border-t pt-3">
                    <Button size="sm" className="flex-1 sm:flex-none" onClick={() => { a.updateOrderStatus(o.id, next, "Updated by creator"); toast(`${o.id} → ${next}`); }}>
                      Mark as “{next}”
                    </Button>
                    <Button size="sm" variant="ghost" asChild><Link to={`/creator/orders/${o.id}`}>Details</Link></Button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      ) : (
        <EmptyState icon={Package} title="Nothing here" text="Orders in this stage will show up here." />
      )}
    </div>
  );
}
