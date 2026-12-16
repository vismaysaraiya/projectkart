import { Link, useSearchParams } from "react-router-dom";
import { CheckCircle2, Copy, Package, Store, Truck } from "lucide-react";
import { useStore } from "@/store/AppStore";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { DemoTag, StatusBadge } from "@/components/shared/bits";
import { useToast } from "@/components/ui/toast";
import { formatDate, formatINR } from "@/lib/utils";

export default function OrderSuccess() {
  const s = useStore();
  const toast = useToast();
  const [params] = useSearchParams();
  const ids = params.get("ids")?.split(",").filter(Boolean) ?? [];
  const orders = s.orders.filter((o) => ids.includes(o.id));
  const total = orders.reduce((a, o) => a + o.total, 0);

  return (
    <div className="mx-auto max-w-xl">
      <div className="flex flex-col items-center py-6 text-center animate-in">
        <span className="flex size-20 items-center justify-center rounded-full bg-emerald-100 ring-8 ring-emerald-50">
          <CheckCircle2 className="size-11 text-emerald-600" />
        </span>
        <h1 className="mt-5 text-2xl font-extrabold">Order placed!</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          {orders.length > 1 ? `${orders.length} orders` : "Your order"} · {formatINR(total)} · <DemoTag className="align-middle" />
        </p>
      </div>
      <div className="grid gap-3">
        {orders.map((o) => {
          const creator = s.creators.find((c) => c.id === o.creatorId)!;
          return (
            <Card key={o.id} className="p-4">
              <div className="flex items-center justify-between gap-2">
                <p className="font-bold">{o.id}</p>
                <StatusBadge status={o.status} />
              </div>
              <p className="text-sm text-muted-foreground">{o.items.map((i) => `${i.name} × ${i.qty}`).join(", ")}</p>
              <div className="mt-3 grid gap-1.5 rounded-xl bg-muted/70 p-3 text-sm">
                <p className="flex justify-between"><span className="text-muted-foreground">Payment</span><span className="font-semibold">{o.paymentMethod} · {o.paymentStatus}</span></p>
                <p className="flex justify-between"><span className="text-muted-foreground">Transaction</span><span className="font-mono text-xs">{o.transactionId}</span></p>
                <p className="flex justify-between"><span className="text-muted-foreground">Expected by</span><span className="font-semibold">{formatDate(o.expectedBy)}</span></p>
              </div>
              {o.deliveryMethod === "Courier" ? (
                <div className="mt-3 flex items-center gap-3 rounded-xl border border-blue-100 bg-blue-50 p-3 text-sm">
                  <Truck className="size-5 shrink-0 text-blue-700" />
                  <div className="min-w-0 flex-1">
                    <p className="text-xs text-blue-900/70">{o.courierPartner} tracking (mock)</p>
                    <p className="truncate font-mono font-bold text-blue-950">{o.trackingNumber}</p>
                  </div>
                  <button
                    className="rounded-full p-2 hover:bg-blue-100 cursor-pointer"
                    aria-label="Copy tracking number"
                    onClick={async () => { try { await navigator.clipboard.writeText(o.trackingNumber ?? ""); toast("Tracking number copied", { tone: "info" }); } catch { toast("Copy not available here", { tone: "error" }); } }}
                  >
                    <Copy className="size-4" />
                  </button>
                </div>
              ) : (
                <div className="mt-3 flex gap-3 rounded-xl border border-violet-100 bg-violet-50 p-3 text-sm">
                  <Store className="mt-0.5 size-5 shrink-0 text-violet-700" />
                  <div>
                    <p className="font-bold">Pickup from {creator.studio}, {creator.area}, {creator.city}</p>
                    <p className="text-muted-foreground">{creator.pickupInstructions}</p>
                  </div>
                </div>
              )}
              <Button variant="outline" className="mt-3 w-full" asChild><Link to={`/orders/${o.id}`}><Package /> Track order</Link></Button>
            </Card>
          );
        })}
      </div>
      <div className="mt-6 flex flex-col gap-2 sm:flex-row">
        <Button className="flex-1" asChild><Link to="/orders">View all orders</Link></Button>
        <Button variant="ghost" className="flex-1" asChild><Link to="/catalogue">Continue shopping</Link></Button>
      </div>
    </div>
  );
}
