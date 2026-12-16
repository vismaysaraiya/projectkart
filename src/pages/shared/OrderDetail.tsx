import * as React from "react";
import { Link, useParams } from "react-router-dom";
import { Check, Copy, KeyRound, MapPin, Package, Phone, Store, Truck, UserRound, XCircle } from "lucide-react";
import type { OrderStatus } from "@/data/types";
import { useActions, useStore } from "@/store/AppStore";
import { nextStatuses } from "@/store/selectors";
import { ProjectImage } from "@/components/shared/ProjectImage";
import { DemoTag, EmptyState, PageHeader, StatusBadge } from "@/components/shared/bits";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { NativeSelect } from "@/components/ui/input";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useToast } from "@/components/ui/toast";
import { cn, formatDate, formatDateTime, formatINR } from "@/lib/utils";

const ALL_STATUSES: OrderStatus[] = ["Placed", "Confirmed", "In Progress", "Shipped", "Ready for Pickup", "Delivered", "Picked Up", "Cancelled"];
const STEP_TEXT: Record<string, string> = {
  Placed: "Order received and payment recorded",
  Confirmed: "Creator accepted the order",
  "In Progress": "Your project is being made",
  Shipped: "Handed to courier",
  "Ready for Pickup": "Packed and waiting at the studio",
  Delivered: "Delivered to your address",
  "Picked Up": "Collected from the creator",
};

export default function OrderDetail({ mode }: { mode: "customer" | "creator" | "admin" }) {
  const { id } = useParams();
  const s = useStore();
  const a = useActions();
  const toast = useToast();
  const [cancelOpen, setCancelOpen] = React.useState(false);
  const [adminStatus, setAdminStatus] = React.useState<OrderStatus | "">("");
  const o = s.orders.find((x) => x.id === id);
  const backTo = mode === "customer" ? "/orders" : mode === "creator" ? "/creator/orders" : "/admin/orders";

  if (!o || (mode === "customer" && o.customerId !== s.currentCustomerId) || (mode === "creator" && o.creatorId !== s.currentCreatorId))
    return <EmptyState icon={Package} title="Order not found" text="It may belong to a different demo account." action={<Button asChild><Link to={backTo}>Back to orders</Link></Button>} />;

  const creator = s.creators.find((c) => c.id === o.creatorId)!;
  const customer = s.customers.find((c) => c.id === o.customerId)!;
  const { flow, idx, next } = nextStatuses(o);
  const cancelled = o.status === "Cancelled";
  const canCancel = ["Placed", "Confirmed"].includes(o.status) && mode !== "admin";
  const pickupCode = o.id.replace(/\D/g, "").slice(-4);
  const reached = (st: OrderStatus) => o.history.find((h) => h.status === st);

  const advance = () => {
    if (!next) return;
    a.updateOrderStatus(o.id, next, mode === "creator" ? "Updated by creator" : undefined);
    toast(`Order marked “${next}”`, { description: o.id });
  };

  return (
    <div className="mx-auto max-w-4xl">
      <PageHeader
        title={`Order ${o.id}`}
        subtitle={<>Placed {formatDateTime(o.createdAt)} · {o.type === "Custom" ? "Custom project" : "Ready-made"}</>}
        back={backTo}
        action={<StatusBadge status={o.status} className="text-xs" />}
      />

      <div className="grid gap-5 md:grid-cols-[1.2fr_1fr]">
        <div className="grid content-start gap-5">
          {/* Tracking */}
          <Card className="p-4 md:p-5">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="font-bold">Order tracking</h2>
              {!cancelled && <span className="text-xs text-muted-foreground">Expected by {formatDate(o.expectedBy)}</span>}
            </div>
            {cancelled ? (
              <div className="flex items-start gap-3 rounded-xl bg-red-50 p-3 text-sm text-red-900">
                <XCircle className="mt-0.5 size-5 shrink-0" />
                <div>
                  <p className="font-bold">Order cancelled</p>
                  <p>{o.history.find((h) => h.status === "Cancelled")?.note ?? "Cancelled"} · {o.paymentStatus === "Refunded" ? "Demo refund issued" : "No payment was due"}</p>
                </div>
              </div>
            ) : (
              <ol className="relative grid gap-0">
                {flow.map((st, i) => {
                  const done = i <= idx;
                  const current = i === idx;
                  const h = reached(st);
                  return (
                    <li key={st} className="relative flex gap-3 pb-5 last:pb-0">
                      {i < flow.length - 1 && <span className={cn("absolute left-[13px] top-7 h-[calc(100%-20px)] w-0.5", i < idx ? "bg-violet-600" : "bg-border")} />}
                      <span className={cn("relative z-10 flex size-7 shrink-0 items-center justify-center rounded-full border-2", done ? "border-violet-600 bg-violet-600 text-white" : "border-border bg-white", current && "ring-4 ring-violet-100")}>
                        {done ? <Check className="size-3.5" strokeWidth={3} /> : <span className="size-1.5 rounded-full bg-slate-300" />}
                      </span>
                      <div className="min-w-0 pt-0.5">
                        <p className={cn("text-sm font-bold", !done && "text-muted-foreground")}>{st}</p>
                        <p className="text-xs text-muted-foreground">{h ? `${formatDateTime(h.at)}${h.note ? ` · ${h.note}` : ""}` : STEP_TEXT[st]}</p>
                      </div>
                    </li>
                  );
                })}
              </ol>
            )}

            {/* Role actions */}
            {mode === "creator" && !cancelled && next && (
              <div className="mt-5 grid gap-2 border-t pt-4 sm:grid-cols-2">
                <Button onClick={advance}>Mark as “{next}”</Button>
                {canCancel && <Button variant="outline" className="text-destructive" onClick={() => setCancelOpen(true)}>Cancel order</Button>}
              </div>
            )}
            {mode === "admin" && (
              <div className="mt-5 flex flex-col gap-2 border-t pt-4 sm:flex-row">
                <NativeSelect value={adminStatus} onChange={(e) => setAdminStatus(e.target.value as OrderStatus)} aria-label="Set order status">
                  <option value="">Set status…</option>
                  {ALL_STATUSES.filter((st) => st === "Cancelled" || flow.includes(st)).map((st) => <option key={st} value={st} disabled={st === o.status}>{st}</option>)}
                </NativeSelect>
                <Button
                  disabled={!adminStatus}
                  onClick={() => {
                    if (!adminStatus) return;
                    a.updateOrderStatus(o.id, adminStatus, "Updated by admin");
                    toast(`Status set to “${adminStatus}”`);
                    setAdminStatus("");
                  }}
                >
                  Update status
                </Button>
              </div>
            )}
            {mode === "customer" && canCancel && (
              <Button variant="outline" className="mt-5 w-full text-destructive" onClick={() => setCancelOpen(true)}>Cancel order</Button>
            )}
          </Card>

          {/* Items */}
          <Card className="p-4 md:p-5">
            <h2 className="mb-3 font-bold">Items</h2>
            <ul className="grid gap-3">
              {o.items.map((it, i) => {
                const p = it.projectId ? s.projects.find((x) => x.id === it.projectId) : undefined;
                const inner = (
                  <>
                    <span className="size-14 shrink-0 overflow-hidden rounded-xl"><ProjectImage image={it.image} categoryId={p?.categoryId} size="sm" /></span>
                    <span className="min-w-0 flex-1">
                      <span className="line-clamp-2 text-sm font-semibold">{it.name}</span>
                      <span className="text-xs text-muted-foreground">Qty {it.qty} × {formatINR(it.price)}</span>
                    </span>
                    <span className="text-sm font-bold">{formatINR(it.qty * it.price)}</span>
                  </>
                );
                return (
                  <li key={i}>
                    {it.custom && mode === "customer" ? (
                      <Link to={`/custom-requests/${it.custom.requestId}`} className="flex items-center gap-3">{inner}</Link>
                    ) : p && !it.custom ? (
                      <Link to={`/project/${p.id}`} className="flex items-center gap-3">{inner}</Link>
                    ) : (
                      <div className="flex items-center gap-3">{inner}</div>
                    )}
                  </li>
                );
              })}
            </ul>
          </Card>
        </div>

        <div className="grid content-start gap-5">
          {/* Delivery */}
          <Card className="p-4 md:p-5">
            <h2 className="mb-3 flex items-center gap-2 font-bold">
              {o.deliveryMethod === "Courier" ? <Truck className="size-5 text-blue-600" /> : <Store className="size-5 text-violet-600" />}
              {o.deliveryMethod === "Courier" ? "Courier delivery" : "Pickup from creator"}
            </h2>
            {o.deliveryMethod === "Courier" ? (
              <div className="grid gap-3 text-sm">
                <div className="flex items-center gap-2 rounded-xl bg-blue-50 p-3">
                  <div className="min-w-0 flex-1">
                    <p className="text-xs text-blue-900/70">{o.courierPartner} · mock tracking no.</p>
                    <p className="truncate font-mono font-bold">{o.trackingNumber}</p>
                  </div>
                  <button
                    className="rounded-full p-2 hover:bg-blue-100 cursor-pointer"
                    aria-label="Copy tracking number"
                    onClick={async () => { try { await navigator.clipboard.writeText(o.trackingNumber ?? ""); toast("Copied", { tone: "info" }); } catch { toast("Copy not available here", { tone: "error" }); } }}
                  >
                    <Copy className="size-4" />
                  </button>
                </div>
                <p className="flex gap-2"><MapPin className="mt-0.5 size-4 shrink-0 text-muted-foreground" />{o.address}</p>
              </div>
            ) : (
              <div className="grid gap-3 text-sm">
                <div>
                  <p className="font-bold">{creator.studio}</p>
                  <p className="flex gap-2 text-muted-foreground"><MapPin className="mt-0.5 size-4 shrink-0" />{creator.area}, {creator.city}</p>
                </div>
                <p className="rounded-xl bg-violet-50 p-3 text-violet-950">{creator.pickupInstructions}</p>
                <p className="flex items-center gap-2"><Phone className="size-4 text-muted-foreground" /> {creator.phone} <span className="text-xs text-muted-foreground">(masked sample)</span></p>
                {mode !== "admin" && (
                  <div className="flex items-center gap-3 rounded-xl border border-dashed border-violet-300 p-3">
                    <KeyRound className="size-5 text-violet-600" />
                    <div>
                      <p className="text-xs text-muted-foreground">{mode === "customer" ? "Show this pickup code to the creator" : "Ask the parent for pickup code"}</p>
                      <p className="font-mono text-xl font-extrabold tracking-[0.3em]">{pickupCode}</p>
                    </div>
                  </div>
                )}
              </div>
            )}
          </Card>

          {/* People */}
          {mode !== "customer" && (
            <Card className="p-4 md:p-5">
              <h2 className="mb-2 flex items-center gap-2 font-bold"><UserRound className="size-5" /> Customer</h2>
              <p className="text-sm font-semibold">{customer.name}</p>
              <p className="text-sm text-muted-foreground">{customer.city} · {customer.phone}</p>
              {mode === "admin" && <p className="mt-2 text-sm">Creator: <b>{creator.studio}</b> ({creator.city})</p>}
            </Card>
          )}
          {mode === "customer" && (
            <Card className="p-4 md:p-5">
              <h2 className="mb-2 font-bold">Sold by</h2>
              <Link to={`/creators/${creator.id}`} className="text-sm font-semibold text-primary hover:underline">{creator.studio}</Link>
              <p className="text-sm text-muted-foreground">{creator.name} · {creator.city}</p>
            </Card>
          )}

          {/* Payment */}
          <Card className="p-4 md:p-5">
            <h2 className="mb-3 flex items-center gap-2 font-bold">Payment <DemoTag /></h2>
            <dl className="grid gap-2 text-sm">
              <div className="flex justify-between"><dt className="text-muted-foreground">Subtotal</dt><dd>{formatINR(o.subtotal)}</dd></div>
              <div className="flex justify-between"><dt className="text-muted-foreground">Delivery</dt><dd>{o.deliveryFee ? formatINR(o.deliveryFee) : "Free"}</dd></div>
              <div className="flex justify-between border-t pt-2 font-extrabold"><dt>Total</dt><dd>{formatINR(o.total)}</dd></div>
              <div className="flex justify-between"><dt className="text-muted-foreground">Method</dt><dd>{o.paymentMethod === "Card" ? "Card (demo)" : o.paymentMethod}</dd></div>
              <div className="flex justify-between"><dt className="text-muted-foreground">Status</dt><dd><StatusBadge status={o.paymentStatus} /></dd></div>
              <div className="flex justify-between"><dt className="text-muted-foreground">Transaction</dt><dd className="font-mono text-xs">{o.transactionId}</dd></div>
              {mode !== "customer" && (
                <>
                  <div className="flex justify-between border-t pt-2"><dt className="text-muted-foreground">Platform commission ({o.commissionRate}%)</dt><dd>− {formatINR(o.commission)}</dd></div>
                  <div className="flex justify-between font-bold text-emerald-700"><dt>Creator earning</dt><dd>{formatINR(o.creatorEarning)}</dd></div>
                </>
              )}
            </dl>
          </Card>
        </div>
      </div>

      <Dialog open={cancelOpen} onOpenChange={setCancelOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Cancel order {o.id}?</DialogTitle>
            <DialogDescription>
              {o.paymentMethod === "COD" ? "No payment was taken for this COD order." : "A demo refund will be recorded to the original payment method."}
            </DialogDescription>
          </DialogHeader>
          <div className="flex gap-2">
            <Button
              variant="destructive"
              className="flex-1"
              onClick={() => {
                a.updateOrderStatus(o.id, "Cancelled", mode === "customer" ? "Cancelled by customer" : "Cancelled by creator");
                setCancelOpen(false);
                toast("Order cancelled", { tone: "info" });
              }}
            >
              Yes, cancel
            </Button>
            <Button variant="outline" className="flex-1" onClick={() => setCancelOpen(false)}>Keep order</Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
