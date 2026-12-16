import * as React from "react";
import { Calendar, CheckCircle2, IndianRupee, Inbox, MapPin, Send, Store, Truck } from "lucide-react";
import type { CustomRequest } from "@/data/types";
import { useActions, useStore } from "@/store/AppStore";
import { EmptyState, PageHeader, StatusBadge } from "@/components/shared/bits";
import { Button } from "@/components/ui/button";
import { Input, Textarea } from "@/components/ui/input";
import { Field } from "@/components/ui/label";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useToast } from "@/components/ui/toast";
import { iconByName, pastel } from "@/lib/palette";
import { formatDate, formatINR } from "@/lib/utils";

export default function CreatorRequests() {
  const s = useStore();
  const a = useActions();
  const toast = useToast();
  const me = s.creators.find((c) => c.id === s.currentCreatorId)!;
  const [tab, setTab] = React.useState("open");
  const [quoting, setQuoting] = React.useState<CustomRequest | null>(null);
  const [form, setForm] = React.useState({ price: 0, days: 5, message: "", includes: "Explanation chart, Labels" });

  const myQuote = (rid: string) => s.quotations.find((q) => q.requestId === rid && q.creatorId === me.id);
  const open = s.requests.filter((r) => r.status === "Open").sort((x, y) => Number(me.specialties.includes(s.categories.find((c) => c.id === y.categoryId)?.name ?? "")) - Number(me.specialties.includes(s.categories.find((c) => c.id === x.categoryId)?.name ?? "")));
  const quoted = s.requests.filter((r) => myQuote(r.id));
  const list = tab === "open" ? open : quoted;

  const openQuote = (r: CustomRequest) => {
    const q = myQuote(r.id);
    setForm(q ? { price: q.price, days: q.days, message: q.message, includes: q.includes.join(", ") } : { price: Math.round((r.budgetMin + r.budgetMax) / 2 / 10) * 10 - 1, days: 5, message: "", includes: "Explanation chart, Labels" });
    setQuoting(r);
  };
  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!quoting || form.price < 199 || form.message.trim().length < 10) return toast("Add a price (min ₹199) and a short message", { tone: "error" });
    a.submitQuotation({ requestId: quoting.id, creatorId: me.id, price: form.price, days: form.days, message: form.message.trim(), includes: form.includes.split(",").map((x) => x.trim()).filter(Boolean) });
    toast("Quotation sent", { description: `The parent can now accept it for ${formatINR(form.price)}.` });
    setQuoting(null);
  };

  return (
    <div>
      <PageHeader title="Custom requests" subtitle="Parents describe a project; send your best quote." />
      <Tabs value={tab} onValueChange={setTab}>
        <TabsList className="mb-4 max-w-sm">
          <TabsTrigger value="open">Open ({open.length})</TabsTrigger>
          <TabsTrigger value="quoted">My quotes ({quoted.length})</TabsTrigger>
        </TabsList>
      </Tabs>
      {list.length ? (
        <div className="grid gap-3 lg:grid-cols-2">
          {list.map((r) => {
            const cat = s.categories.find((c) => c.id === r.categoryId);
            const Icon = iconByName(cat?.icon ?? "Sparkles");
            const p = pastel(cat?.color ?? "violet");
            const q = myQuote(r.id);
            const others = s.quotations.filter((x) => x.requestId === r.id && x.creatorId !== me.id).length;
            const match = me.specialties.includes(cat?.name ?? "");
            return (
              <div key={r.id} className="flex flex-col rounded-2xl border bg-white p-4">
                <div className="flex items-start gap-3">
                  <span className={`flex size-11 shrink-0 items-center justify-center rounded-xl ${p.tint}`}><Icon className={`size-5 ${p.ink}`} /></span>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-start justify-between gap-2">
                      <p className="text-sm font-bold">{r.title}</p>
                      <StatusBadge status={r.status} />
                    </div>
                    <p className="text-xs text-muted-foreground">{r.id} · {cat?.name} · {r.schoolClass}{match && <span className="ml-1.5 font-semibold text-violet-700">· Matches your specialty</span>}</p>
                  </div>
                </div>
                <p className="mt-3 line-clamp-3 text-sm text-foreground/85">{r.description}</p>
                <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground">
                  <span className="flex items-center gap-1"><IndianRupee className="size-3" />{formatINR(r.budgetMin)}–{formatINR(r.budgetMax)}</span>
                  <span className="flex items-center gap-1"><Calendar className="size-3" />By {formatDate(r.neededBy)}</span>
                  <span className="flex items-center gap-1"><MapPin className="size-3" />{r.city}</span>
                  <span className="flex items-center gap-1">{r.deliveryPreference === "Courier" ? <Truck className="size-3" /> : <Store className="size-3" />}{r.deliveryPreference}</span>
                </div>
                <div className="mt-auto flex items-center justify-between gap-2 border-t pt-3 mt-4">
                  {q ? (
                    <span className="flex items-center gap-1.5 text-sm">
                      <CheckCircle2 className="size-4 text-emerald-600" /> Your quote <b>{formatINR(q.price)}</b> · <StatusBadge status={q.status} />
                    </span>
                  ) : (
                    <span className="text-xs text-muted-foreground">{others} other quote{others === 1 ? "" : "s"}</span>
                  )}
                  {r.status === "Open" && <Button size="sm" variant={q ? "outline" : "default"} onClick={() => openQuote(r)}><Send /> {q ? "Update" : "Send quote"}</Button>}
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <EmptyState icon={Inbox} title={tab === "open" ? "No open requests" : "No quotes sent yet"} text="New custom requests from parents appear here." />
      )}

      <Dialog open={!!quoting} onOpenChange={(o) => !o && setQuoting(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Quote for “{quoting?.title}”</DialogTitle>
            <DialogDescription>Budget {quoting && `${formatINR(quoting.budgetMin)}–${formatINR(quoting.budgetMax)}`} · platform commission {s.settings.commissionRate}%.</DialogDescription>
          </DialogHeader>
          <form className="grid gap-3" onSubmit={submit}>
            <div className="grid grid-cols-2 gap-3">
              <Field label="Your price (₹)"><Input type="number" inputMode="numeric" min={199} value={form.price} onChange={(e) => setForm({ ...form, price: Number(e.target.value) })} /></Field>
              <Field label="Ready in (days)"><Input type="number" inputMode="numeric" min={1} value={form.days} onChange={(e) => setForm({ ...form, days: Math.max(1, Number(e.target.value)) })} /></Field>
            </div>
            <p className="-mt-1 text-xs text-muted-foreground">You'll earn {formatINR(form.price * (1 - s.settings.commissionRate / 100))} after commission.</p>
            <Field label="Message to parent"><Textarea rows={3} value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} placeholder="How you'll build it, materials, what makes it stand out…" /></Field>
            <Field label="Includes (comma separated)"><Input value={form.includes} onChange={(e) => setForm({ ...form, includes: e.target.value })} /></Field>
            <Button type="submit" size="lg" className="mt-1"><Send /> Send quotation</Button>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
