import * as React from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { BadgeCheck, Calendar, Check, Clock, IndianRupee, MapPin, MessageSquare, Package, Truck, Store, Hourglass } from "lucide-react";
import { useActions, useStore } from "@/store/AppStore";
import { EmptyState, PageHeader, Rating, StatusBadge } from "@/components/shared/bits";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Avatar } from "@/components/ui/misc";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useToast } from "@/components/ui/toast";
import { cn, formatDate, formatINR } from "@/lib/utils";

export default function CustomRequestDetail() {
  const { id } = useParams();
  const s = useStore();
  const a = useActions();
  const nav = useNavigate();
  const toast = useToast();
  const [sort, setSort] = React.useState<"price" | "days" | "rating">("price");
  const [selected, setSelected] = React.useState<string | null>(null);
  const [closeOpen, setCloseOpen] = React.useState(false);

  const r = s.requests.find((x) => x.id === id && x.customerId === s.currentCustomerId);
  if (!r) return <EmptyState icon={MessageSquare} title="Request not found" action={<Button asChild><Link to="/custom-requests">My requests</Link></Button>} />;

  const cat = s.categories.find((c) => c.id === r.categoryId);
  const quotes = s.quotations
    .filter((q) => q.requestId === r.id)
    .map((q) => ({ ...q, creator: s.creators.find((c) => c.id === q.creatorId)! }))
    .sort((x, y) => (sort === "price" ? x.price - y.price : sort === "days" ? x.days - y.days : y.creator.rating - x.creator.rating));
  const lowest = quotes.length ? Math.min(...quotes.map((q) => q.price)) : 0;
  const fastest = quotes.length ? Math.min(...quotes.map((q) => q.days)) : 0;
  const chosen = quotes.find((q) => q.id === selected);
  const open = r.status === "Open";

  const proceed = () => {
    if (!chosen) return;
    a.startCheckout({ kind: "quote", requestId: r.id, quotationId: chosen.id });
    setSelected(null);
    nav("/checkout");
  };

  return (
    <div className="mx-auto max-w-4xl">
      <PageHeader title={r.title} subtitle={`${r.id} · posted ${formatDate(r.createdAt)}`} back="/custom-requests" action={<StatusBadge status={r.status} className="text-xs" />} />

      <Card className="mb-5 p-4 md:p-5">
        <div className="grid gap-3 text-sm sm:grid-cols-4">
          <p className="flex items-center gap-2"><IndianRupee className="size-4 text-primary" /><span><span className="block text-xs text-muted-foreground">Budget</span><b>{formatINR(r.budgetMin)} – {formatINR(r.budgetMax)}</b></span></p>
          <p className="flex items-center gap-2"><Calendar className="size-4 text-primary" /><span><span className="block text-xs text-muted-foreground">Needed by</span><b>{formatDate(r.neededBy)}</b></span></p>
          <p className="flex items-center gap-2">{r.deliveryPreference === "Courier" ? <Truck className="size-4 text-primary" /> : <Store className="size-4 text-primary" />}<span><span className="block text-xs text-muted-foreground">Delivery</span><b>{r.deliveryPreference}</b></span></p>
          <p className="flex items-center gap-2"><MapPin className="size-4 text-primary" /><span><span className="block text-xs text-muted-foreground">{cat?.name} · {r.schoolClass}</span><b>{r.city}</b></span></p>
        </div>
        <p className="mt-4 rounded-xl bg-muted/70 p-3 text-sm leading-relaxed">{r.description}</p>
        {open && (
          <button onClick={() => setCloseOpen(true)} className="mt-3 text-xs font-semibold text-muted-foreground underline cursor-pointer">Close this request</button>
        )}
      </Card>

      {r.orderId && (
        <Link to={`/orders/${r.orderId}`} className="mb-5 flex items-center gap-3 rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-sm">
          <Package className="size-5 text-emerald-700" />
          <span className="flex-1"><b>Order {r.orderId}</b> placed with the selected creator. Tap to track.</span>
        </Link>
      )}

      <div className="mb-3 flex flex-wrap items-end justify-between gap-2">
        <h2 className="text-lg font-extrabold">{quotes.length} quotation{quotes.length === 1 ? "" : "s"}</h2>
        {quotes.length > 1 && (
          <div className="flex gap-1 rounded-full bg-muted p-1 text-xs font-semibold" role="group" aria-label="Sort quotations">
            {([["price", "Lowest price"], ["days", "Fastest"], ["rating", "Top rated"]] as const).map(([k, l]) => (
              <button key={k} onClick={() => setSort(k)} aria-pressed={sort === k} className={cn("rounded-full px-3 py-1.5 cursor-pointer", sort === k && "bg-white shadow-sm")}>{l}</button>
            ))}
          </div>
        )}
      </div>

      {quotes.length === 0 ? (
        <EmptyState icon={Hourglass} title="Waiting for quotations" text="Creators usually respond within a few hours." />
      ) : (
        <div className="grid gap-3">
          {quotes.map((q) => (
            <Card key={q.id} className={cn("p-4 md:p-5", q.status === "Accepted" && "border-emerald-300 ring-2 ring-emerald-100", q.status === "Declined" && "opacity-60")}>
              <div className="flex flex-col gap-4 md:flex-row md:items-start">
                <Link to={`/creators/${q.creator.id}`} className="flex flex-1 items-start gap-3">
                  <Avatar name={q.creator.name} />
                  <span className="min-w-0">
                    <span className="flex items-center gap-1 text-sm font-bold">{q.creator.studio} {q.creator.verified && <BadgeCheck className="size-4 text-blue-600" />}</span>
                    <span className="flex items-center gap-2 text-xs text-muted-foreground"><MapPin className="size-3" />{q.creator.city} <Rating value={q.creator.rating} count={q.creator.reviews} /></span>
                    <span className="mt-2 block text-sm text-foreground/85">“{q.message}”</span>
                    <span className="mt-2 flex flex-wrap gap-1.5">
                      {q.includes.map((inc) => <span key={inc} className="inline-flex items-center gap-1 rounded-full bg-muted px-2 py-0.5 text-[11px] font-medium"><Check className="size-3 text-emerald-600" />{inc}</span>)}
                    </span>
                  </span>
                </Link>
                <div className="flex items-center justify-between gap-3 border-t pt-3 md:w-48 md:flex-col md:items-end md:border-0 md:pt-0">
                  <div className="md:text-right">
                    <p className="text-2xl font-extrabold">{formatINR(q.price)}</p>
                    <p className="flex items-center gap-1 text-xs text-muted-foreground md:justify-end"><Clock className="size-3" /> Ready in {q.days} days</p>
                    <div className="mt-1 flex gap-1 md:justify-end">
                      {q.price === lowest && quotes.length > 1 && <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-bold text-emerald-800">Lowest</span>}
                      {q.days === fastest && quotes.length > 1 && <span className="rounded-full bg-blue-100 px-2 py-0.5 text-[10px] font-bold text-blue-800">Fastest</span>}
                    </div>
                  </div>
                  {open ? (
                    <Button onClick={() => setSelected(q.id)}>Select quote</Button>
                  ) : (
                    <StatusBadge status={q.status} />
                  )}
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}

      <Dialog open={!!chosen} onOpenChange={(o) => !o && setSelected(null)}>
        <DialogContent>
          {chosen && (
            <>
              <DialogHeader>
                <DialogTitle>Accept quote from {chosen.creator.studio}?</DialogTitle>
                <DialogDescription>You'll go to checkout to pay {formatINR(chosen.price)} (demo). Other quotations will be declined.</DialogDescription>
              </DialogHeader>
              <div className="mb-4 grid gap-1.5 rounded-xl bg-muted/70 p-3 text-sm">
                <p className="flex justify-between"><span className="text-muted-foreground">Price</span><b>{formatINR(chosen.price)}</b></p>
                <p className="flex justify-between"><span className="text-muted-foreground">Ready in</span><b>{chosen.days} days</b></p>
                <p className="flex justify-between"><span className="text-muted-foreground">Creator city</span><b>{chosen.creator.city}</b></p>
              </div>
              <Button size="lg" className="w-full" onClick={proceed}>Continue to checkout</Button>
            </>
          )}
        </DialogContent>
      </Dialog>

      <Dialog open={closeOpen} onOpenChange={setCloseOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Close this request?</DialogTitle>
            <DialogDescription>Creators will no longer be able to send quotations.</DialogDescription>
          </DialogHeader>
          <div className="flex gap-2">
            <Button variant="destructive" className="flex-1" onClick={() => { a.closeRequest(r.id); setCloseOpen(false); toast("Request closed", { tone: "info" }); }}>Close request</Button>
            <Button variant="outline" className="flex-1" onClick={() => setCloseOpen(false)}>Keep open</Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
