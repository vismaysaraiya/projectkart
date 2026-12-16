import * as React from "react";
import { Link, useNavigate } from "react-router-dom";
import { AlertTriangle, Banknote, Check, CheckCircle2, CreditCard, Loader2, Lock, MapPin, ShieldCheck, ShoppingCart, Smartphone, Store, Truck, XCircle } from "lucide-react";
import type { PaymentMethod } from "@/data/types";
import { useActions, useStore } from "@/store/AppStore";
import { cartTotals } from "@/store/selectors";
import { ProjectImage } from "@/components/shared/ProjectImage";
import { DemoTag, EmptyState, PageHeader } from "@/components/shared/bits";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Textarea } from "@/components/ui/input";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { cn, formatINR } from "@/lib/utils";

type Line = { key: string; name: string; image: string; categoryId?: string; qty: number; price: number; creatorId: string; deliveryMethod: string };

function OptionCard({ selected, disabled, onClick, icon: Icon, title, text, right }: { selected: boolean; disabled?: boolean; onClick: () => void; icon: typeof Truck; title: string; text: React.ReactNode; right?: React.ReactNode }) {
  return (
    <button
      type="button"
      disabled={disabled}
      onClick={onClick}
      aria-pressed={selected}
      className={cn(
        "flex w-full items-start gap-3 rounded-2xl border p-3.5 text-left transition disabled:cursor-not-allowed disabled:opacity-50 cursor-pointer",
        selected ? "border-violet-600 bg-violet-50/60 ring-2 ring-violet-200" : "bg-white hover:border-violet-300",
      )}
    >
      <span className={cn("flex size-10 shrink-0 items-center justify-center rounded-xl", selected ? "bg-violet-600 text-white" : "bg-muted text-foreground")}>
        <Icon className="size-5" />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-sm font-bold">{title}</span>
        <span className="block text-xs text-muted-foreground">{text}</span>
      </span>
      {right}
      <span className={cn("mt-1 flex size-5 shrink-0 items-center justify-center rounded-full border-2", selected ? "border-violet-600 bg-violet-600" : "border-slate-300")}>
        {selected && <Check className="size-3 text-white" strokeWidth={3} />}
      </span>
    </button>
  );
}

export default function Checkout() {
  const s = useStore();
  const a = useActions();
  const nav = useNavigate();
  const draft = s.checkout;
  const me = s.customers.find((c) => c.id === s.currentCustomerId)!;

  // Build checkout lines from either the cart or an accepted quotation.
  const quote = draft?.kind === "quote" ? s.quotations.find((q) => q.id === draft.quotationId) : undefined;
  const request = draft?.kind === "quote" ? s.requests.find((r) => r.id === draft.requestId) : undefined;
  const lines: Line[] =
    draft?.kind === "quote" && quote && request
      ? [{ key: quote.id, name: `Custom: ${request.title}`, image: `icon:${s.categories.find((c) => c.id === request.categoryId)?.icon ?? "Sparkles"}`, categoryId: request.categoryId, qty: 1, price: quote.price, creatorId: quote.creatorId, deliveryMethod: "Courier & Pickup" }]
      : cartTotals(s).lines.map((l) => ({ key: l.projectId, name: l.project.name, image: l.project.image, categoryId: l.project.categoryId, qty: l.qty, price: l.project.price, creatorId: l.project.creatorId, deliveryMethod: l.project.deliveryMethod }));

  const courierOk = lines.every((l) => l.deliveryMethod !== "Pickup");
  const pickupOk = lines.every((l) => l.deliveryMethod !== "Courier");
  const [method, setMethod] = React.useState<"Courier" | "Pickup">(() =>
    request?.deliveryPreference === "Pickup" && pickupOk ? "Pickup" : courierOk ? "Courier" : "Pickup",
  );
  const [address, setAddress] = React.useState(`${me.name}, ${me.address}, ${me.city} ${me.pincode} · ${me.phone}`);
  const [pay, setPay] = React.useState<PaymentMethod>("UPI");
  const [gateway, setGateway] = React.useState<"closed" | "open" | "processing" | "failed" | "success">("closed");

  React.useEffect(() => {
    if (pay === "COD" && !s.settings.codEnabled) setPay("UPI");
  }, [s.settings.codEnabled, pay]);

  if (!draft || !lines.length)
    return <EmptyState icon={ShoppingCart} title="Nothing to check out" text="Your cart is empty or this checkout has expired." action={<Button asChild><Link to="/catalogue">Shop projects</Link></Button>} />;

  const creatorIds = [...new Set(lines.map((l) => l.creatorId))];
  const groups = creatorIds.map((cid) => ({ creator: s.creators.find((c) => c.id === cid)!, subtotal: lines.filter((l) => l.creatorId === cid).reduce((x, l) => x + l.price * l.qty, 0) }));
  const subtotal = groups.reduce((x, g) => x + g.subtotal, 0);
  const deliveryFee = method === "Courier" ? groups.reduce((x, g) => x + (g.subtotal < s.settings.freeCourierAbove ? s.settings.courierFee : 0), 0) : 0;
  const total = subtotal + deliveryFee;
  const conflict = !courierOk && !pickupOk;
  const canPay = !conflict && (method === "Pickup" || address.trim().length > 10);

  const startPayment = () => {
    if (pay === "COD") return complete();
    setGateway("open");
  };
  const simulate = (outcome: "success" | "failure") => {
    setGateway("processing");
    setTimeout(() => {
      if (outcome === "failure") return setGateway("failed");
      setGateway("success");
      setTimeout(complete, 900);
    }, 1400);
  };
  const complete = () => {
    const ids = a.placeOrders({ deliveryMethod: method, address: method === "Courier" ? address : undefined, paymentMethod: pay });
    setGateway("closed");
    nav(`/order-success?ids=${ids.join(",")}`, { replace: true });
  };

  return (
    <div className="pb-24 md:pb-0">
      <PageHeader title="Checkout" subtitle={<span className="inline-flex items-center gap-1.5"><Lock className="size-3.5" /> Demo checkout — no real payment is taken</span>} back />
      <div className="grid gap-6 lg:grid-cols-[1fr_380px]">
        <div className="grid gap-5">
          {/* Delivery */}
          <Card className="p-4 md:p-5">
            <h2 className="mb-3 flex items-center gap-2 font-bold"><span className="flex size-6 items-center justify-center rounded-full bg-violet-600 text-xs text-white">1</span> Delivery method</h2>
            {conflict && (
              <p className="mb-3 flex items-start gap-2 rounded-xl bg-amber-50 p-3 text-sm text-amber-900">
                <AlertTriangle className="mt-0.5 size-4 shrink-0" /> Your cart mixes courier-only and pickup-only items. Please check out them separately.
              </p>
            )}
            <div className="grid gap-2.5 sm:grid-cols-2">
              <OptionCard selected={method === "Courier"} disabled={!courierOk} onClick={() => setMethod("Courier")} icon={Truck} title="Courier delivery" text={courierOk ? `Free above ${formatINR(s.settings.freeCourierAbove)} per creator · tracking number provided` : "Not available for one or more items"} />
              <OptionCard selected={method === "Pickup"} disabled={!pickupOk} onClick={() => setMethod("Pickup")} icon={Store} title="Pickup from creator" text={pickupOk ? "Free · collect from the creator's studio" : "Not available for one or more items"} />
            </div>
            {method === "Courier" ? (
              <label className="mt-4 grid gap-1.5">
                <span className="flex items-center gap-1.5 text-[13px] font-semibold"><MapPin className="size-4" /> Delivery address</span>
                <Textarea value={address} onChange={(e) => setAddress(e.target.value)} rows={2} />
                <span className="text-xs text-muted-foreground">Sample address from the demo profile — edit freely.</span>
              </label>
            ) : (
              <div className="mt-4 grid gap-2">
                {groups.map((g) => (
                  <div key={g.creator.id} className="rounded-xl bg-muted/70 p-3 text-sm">
                    <p className="font-bold">{g.creator.studio} · {g.creator.city}</p>
                    <p className="text-muted-foreground">{g.creator.pickupInstructions}</p>
                  </div>
                ))}
              </div>
            )}
          </Card>

          {/* Payment */}
          <Card className="p-4 md:p-5">
            <h2 className="mb-3 flex items-center gap-2 font-bold"><span className="flex size-6 items-center justify-center rounded-full bg-violet-600 text-xs text-white">2</span> Payment method <DemoTag /></h2>
            <div className="grid gap-2.5">
              <OptionCard selected={pay === "UPI"} onClick={() => setPay("UPI")} icon={Smartphone} title="UPI" text="Pay with any UPI app (simulated)" />
              <OptionCard selected={pay === "Card"} onClick={() => setPay("Card")} icon={CreditCard} title="Debit / Credit card" text="Uses a built-in demo test card — you never enter card details" />
              {s.settings.codEnabled && <OptionCard selected={pay === "COD"} onClick={() => setPay("COD")} icon={Banknote} title="Cash on Delivery" text={method === "Pickup" ? "Pay the creator at pickup" : "Pay the courier on delivery"} />}
            </div>
            {!s.settings.codEnabled && <p className="mt-2 text-xs text-muted-foreground">Cash on Delivery is turned off in demo settings.</p>}
          </Card>
        </div>

        {/* Summary */}
        <aside className="h-fit lg:sticky lg:top-28">
          <Card className="p-4 md:p-5">
            <h2 className="mb-3 flex items-center gap-2 font-bold"><span className="flex size-6 items-center justify-center rounded-full bg-violet-600 text-xs text-white">3</span> Review order</h2>
            <ul className="grid gap-3">
              {lines.map((l) => (
                <li key={l.key} className="flex items-center gap-3">
                  <span className="size-12 shrink-0 overflow-hidden rounded-lg"><ProjectImage image={l.image} categoryId={l.categoryId} size="sm" /></span>
                  <span className="min-w-0 flex-1">
                    <span className="line-clamp-1 text-sm font-semibold">{l.name}</span>
                    <span className="text-xs text-muted-foreground">Qty {l.qty} · {s.creators.find((c) => c.id === l.creatorId)?.studio}</span>
                  </span>
                  <span className="text-sm font-bold">{formatINR(l.price * l.qty)}</span>
                </li>
              ))}
            </ul>
            <dl className="mt-4 grid gap-2 border-t pt-3 text-sm">
              <div className="flex justify-between"><dt className="text-muted-foreground">Subtotal</dt><dd>{formatINR(subtotal)}</dd></div>
              <div className="flex justify-between"><dt className="text-muted-foreground">{method === "Courier" ? "Courier" : "Pickup"}</dt><dd>{deliveryFee ? formatINR(deliveryFee) : "Free"}</dd></div>
              <div className="flex justify-between border-t pt-3 text-base font-extrabold"><dt>Total</dt><dd>{formatINR(total)}</dd></div>
            </dl>
            {groups.length > 1 && <p className="mt-2 text-xs text-muted-foreground">Will be placed as {groups.length} orders, one per creator.</p>}
            <Button size="lg" variant="gradient" className="mt-4 hidden w-full lg:flex" disabled={!canPay} onClick={startPayment}>
              {pay === "COD" ? "Place order (COD)" : `Pay ${formatINR(total)}`}
            </Button>
            <p className="mt-3 flex items-center justify-center gap-1.5 text-[11px] text-muted-foreground"><ShieldCheck className="size-3.5" /> DEMO transaction · nothing is charged</p>
          </Card>
        </aside>
      </div>

      <div className="fixed inset-x-0 bottom-16 z-30 flex items-center gap-3 border-t bg-white/95 px-4 py-2.5 backdrop-blur md:bottom-0 lg:hidden">
        <div className="leading-tight"><p className="text-lg font-extrabold">{formatINR(total)}</p><p className="text-[11px] text-muted-foreground">{pay}</p></div>
        <Button size="lg" variant="gradient" className="flex-1" disabled={!canPay} onClick={startPayment}>{pay === "COD" ? "Place order" : "Pay now"}</Button>
      </div>

      {/* Mock payment gateway */}
      <Dialog open={gateway !== "closed"} onOpenChange={(o) => { if (!o && gateway !== "processing" && gateway !== "success") setGateway("closed"); }}>
        <DialogContent onInteractOutside={(e) => e.preventDefault()}>
          <DialogHeader>
            <div className="flex items-center gap-2"><DemoTag /><span className="text-xs font-semibold text-muted-foreground">ProjectKart Demo Pay</span></div>
            <DialogTitle>{gateway === "failed" ? "Payment failed" : gateway === "success" ? "Payment successful" : `Pay ${formatINR(total)}`}</DialogTitle>
            <DialogDescription>This is a simulated gateway. No money moves and no card or bank details are collected.</DialogDescription>
          </DialogHeader>

          {gateway === "open" && (
            <div className="grid gap-4">
              {pay === "UPI" ? (
                <div className="rounded-2xl border bg-muted/50 p-4">
                  <p className="text-xs text-muted-foreground">Paying to</p>
                  <p className="font-bold">projectkart.demo@upi</p>
                  <p className="mt-3 text-xs text-muted-foreground">From (demo UPI ID)</p>
                  <p className="font-mono text-sm">{me.name.split(" ")[0]!.toLowerCase()}@demo-upi</p>
                </div>
              ) : (
                <div className="rounded-2xl bg-gradient-to-br from-slate-800 to-violet-900 p-4 text-white">
                  <div className="flex items-center justify-between text-xs"><span>DEMO TEST CARD</span><CreditCard className="size-5" /></div>
                  <p className="mt-6 font-mono text-lg tracking-widest">•••• •••• •••• 4242</p>
                  <div className="mt-3 flex justify-between text-xs text-white/70"><span>{me.name.toUpperCase()}</span><span>12/30</span></div>
                </div>
              )}
              <div className="grid grid-cols-2 gap-2">
                <Button variant="success" size="lg" onClick={() => simulate("success")}><CheckCircle2 /> Simulate success</Button>
                <Button variant="outline" size="lg" className="text-destructive" onClick={() => simulate("failure")}><XCircle /> Simulate failure</Button>
              </div>
            </div>
          )}
          {gateway === "processing" && (
            <div className="flex flex-col items-center gap-3 py-8">
              <Loader2 className="size-10 animate-spin-slow text-primary" />
              <p className="text-sm font-semibold">Processing demo payment…</p>
            </div>
          )}
          {gateway === "success" && (
            <div className="flex flex-col items-center gap-2 py-6 text-center">
              <span className="flex size-16 items-center justify-center rounded-full bg-emerald-100"><CheckCircle2 className="size-9 text-emerald-600" /></span>
              <p className="font-bold">{formatINR(total)} paid (demo)</p>
              <p className="text-sm text-muted-foreground">Creating your order…</p>
            </div>
          )}
          {gateway === "failed" && (
            <div className="grid gap-4">
              <div className="flex flex-col items-center gap-2 py-4 text-center">
                <span className="flex size-16 items-center justify-center rounded-full bg-red-100"><XCircle className="size-9 text-destructive" /></span>
                <p className="font-bold">The demo bank declined this payment</p>
                <p className="text-sm text-muted-foreground">No order was created and nothing was charged.</p>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <Button onClick={() => setGateway("open")}>Retry payment</Button>
                <Button variant="outline" onClick={() => setGateway("closed")}>Change method</Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
