import { Link, useNavigate } from "react-router-dom";
import { ShoppingCart, Store, Trash2, Truck, Info } from "lucide-react";
import { useActions, useStore } from "@/store/AppStore";
import { cartTotals } from "@/store/selectors";
import { ProjectImage } from "@/components/shared/ProjectImage";
import { EmptyState, PageHeader, QtyStepper } from "@/components/shared/bits";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { useToast } from "@/components/ui/toast";
import { formatINR } from "@/lib/utils";

export default function Cart() {
  const s = useStore();
  const a = useActions();
  const nav = useNavigate();
  const toast = useToast();
  const t = cartTotals(s, "Courier");

  if (!t.lines.length)
    return (
      <div>
        <PageHeader title="Your cart" />
        <EmptyState icon={ShoppingCart} title="Your cart is empty" text="Add a ready-made project, or post a custom request to get quotes." action={<div className="flex gap-2"><Button asChild><Link to="/catalogue">Shop projects</Link></Button><Button variant="outline" asChild><Link to="/custom-requests/new">Request custom</Link></Button></div>} />
      </div>
    );

  const byCreator = [...new Set(t.lines.map((l) => l.project.creatorId))].map((cid) => ({
    creator: s.creators.find((c) => c.id === cid)!,
    lines: t.lines.filter((l) => l.project.creatorId === cid),
  }));
  const toFree = s.settings.freeCourierAbove - Math.min(...byCreator.map((g) => g.lines.reduce((a2, l) => a2 + l.project.price * l.qty, 0)));

  const checkout = () => {
    a.startCheckout({ kind: "cart" });
    nav("/checkout");
  };

  return (
    <div className="pb-24 md:pb-0">
      <PageHeader title="Your cart" subtitle={`${t.count} item${t.count > 1 ? "s" : ""} from ${t.creators} creator${t.creators > 1 ? "s" : ""}`} />
      <div className="grid gap-6 lg:grid-cols-[1fr_360px]">
        <div className="grid gap-4">
          {t.creators > 1 && (
            <p className="flex items-start gap-2 rounded-2xl bg-blue-50 p-3 text-sm text-blue-900">
              <Info className="mt-0.5 size-4 shrink-0" /> Items from different creators are packed and shipped separately, so you'll get one order per creator.
            </p>
          )}
          {byCreator.map((g) => (
            <Card key={g.creator.id} className="overflow-hidden">
              <div className="flex items-center gap-2 border-b bg-muted/50 px-4 py-2.5 text-sm">
                <Store className="size-4 text-primary" />
                <Link to={`/creators/${g.creator.id}`} className="font-bold hover:underline">{g.creator.studio}</Link>
                <span className="text-muted-foreground">· {g.creator.city}</span>
              </div>
              <ul className="divide-y">
                {g.lines.map((l) => (
                  <li key={l.projectId} className="flex gap-3 p-4">
                    <Link to={`/project/${l.projectId}`} className="size-20 shrink-0 overflow-hidden rounded-xl md:size-24">
                      <ProjectImage image={l.project.image} categoryId={l.project.categoryId} size="sm" />
                    </Link>
                    <div className="flex min-w-0 flex-1 flex-col">
                      <Link to={`/project/${l.projectId}`} className="line-clamp-2 text-sm font-bold hover:text-primary">{l.project.name}</Link>
                      <p className="text-xs text-muted-foreground">{l.project.schoolClass} · {l.project.deliveryMethod}</p>
                      <div className="mt-auto flex items-center justify-between gap-2 pt-2">
                        <QtyStepper value={l.qty} min={1} onChange={(v) => a.setCartQty(l.projectId, v)} />
                        <div className="text-right">
                          <p className="font-extrabold">{formatINR(l.project.price * l.qty)}</p>
                          {l.qty > 1 && <p className="text-[11px] text-muted-foreground">{formatINR(l.project.price)} each</p>}
                        </div>
                      </div>
                    </div>
                    <button
                      onClick={() => { a.removeFromCart(l.projectId); toast("Removed from cart", { tone: "info" }); }}
                      className="self-start rounded-full p-2 text-muted-foreground hover:bg-red-50 hover:text-destructive cursor-pointer"
                      aria-label={`Remove ${l.project.name}`}
                    >
                      <Trash2 className="size-4" />
                    </button>
                  </li>
                ))}
              </ul>
            </Card>
          ))}
        </div>

        <aside className="h-fit lg:sticky lg:top-28">
          <Card className="p-4 md:p-5">
            <p className="mb-3 font-bold">Price details</p>
            <dl className="grid gap-2 text-sm">
              <div className="flex justify-between"><dt className="text-muted-foreground">Items ({t.count})</dt><dd>{formatINR(t.mrpTotal)}</dd></div>
              {t.savings > 0 && <div className="flex justify-between text-emerald-700"><dt>Discount</dt><dd>− {formatINR(t.savings)}</dd></div>}
              <div className="flex justify-between"><dt className="text-muted-foreground">Courier (estimate)</dt><dd>{t.deliveryFee ? formatINR(t.deliveryFee) : "Free"}</dd></div>
              <div className="mt-1 flex justify-between border-t pt-3 text-base font-extrabold"><dt>Total</dt><dd>{formatINR(t.total)}</dd></div>
            </dl>
            {toFree > 0 && (
              <p className="mt-3 flex items-center gap-2 rounded-xl bg-violet-50 p-2.5 text-xs text-violet-900">
                <Truck className="size-4 shrink-0" /> Add {formatINR(toFree)} more from a creator for free courier, or choose pickup at checkout.
              </p>
            )}
            <Button size="lg" className="mt-4 hidden w-full lg:flex" onClick={checkout}>Proceed to checkout</Button>
          </Card>
        </aside>
      </div>

      <div className="fixed inset-x-0 bottom-16 z-30 flex items-center gap-3 border-t bg-white/95 px-4 py-2.5 backdrop-blur md:bottom-0 lg:hidden">
        <div className="leading-tight">
          <p className="text-lg font-extrabold">{formatINR(t.total)}</p>
          <p className="text-[11px] text-muted-foreground">incl. est. courier</p>
        </div>
        <Button size="lg" className="flex-1" onClick={checkout}>Checkout</Button>
      </div>
    </div>
  );
}
