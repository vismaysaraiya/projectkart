import * as React from "react";
import { Link, useNavigate } from "react-router-dom";
import { ChevronRight, ClipboardList, GraduationCap, Heart, LogOut, MapPin, MessageSquare, Pencil, ShoppingCart, Mail, Phone } from "lucide-react";
import type { City } from "@/data/types";
import { useActions, useStore } from "@/store/AppStore";
import { isActive } from "@/store/selectors";
import { PageHeader } from "@/components/shared/bits";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Avatar } from "@/components/ui/misc";
import { Input, NativeSelect } from "@/components/ui/input";
import { Field } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useToast } from "@/components/ui/toast";
import { formatDate, formatINR } from "@/lib/utils";

const CITIES: City[] = ["Ahmedabad", "Gandhinagar", "Surat", "Vadodara", "Mumbai", "Pune", "Bengaluru"];

export default function Account() {
  const s = useStore();
  const a = useActions();
  const nav = useNavigate();
  const toast = useToast();
  const me = s.customers.find((c) => c.id === s.currentCustomerId)!;
  const [edit, setEdit] = React.useState(false);
  const [draft, setDraft] = React.useState(me);
  React.useEffect(() => { setDraft(me); }, [me]);

  const orders = s.orders.filter((o) => o.customerId === me.id);
  const spent = orders.filter((o) => o.status !== "Cancelled").reduce((x, o) => x + o.total, 0);
  const requests = s.requests.filter((r) => r.customerId === me.id);

  const links = [
    { to: "/orders", icon: ClipboardList, label: "My orders", meta: `${orders.filter(isActive).length} active` },
    { to: "/custom-requests", icon: MessageSquare, label: "Custom requests", meta: `${requests.filter((r) => r.status === "Open").length} open` },
    { to: "/wishlist", icon: Heart, label: "Wishlist", meta: `${s.wishlist.length} saved` },
    { to: "/cart", icon: ShoppingCart, label: "Cart", meta: `${s.cart.reduce((x, c) => x + c.qty, 0)} items` },
  ];

  return (
    <div className="mx-auto max-w-3xl">
      <PageHeader title="My account" />
      <Card className="overflow-hidden">
        <div className="bg-gradient-to-r from-violet-600 to-blue-600 p-5 text-white">
          <div className="flex items-center gap-4">
            <Avatar name={me.name} className="size-16 text-xl ring-4 ring-white/30" />
            <div className="min-w-0 flex-1">
              <p className="text-lg font-extrabold">{me.name}</p>
              <p className="text-sm text-white/80">Parent · member since {formatDate(me.joined)}</p>
            </div>
            <Button size="icon" variant="ghost" className="text-white hover:bg-white/15" onClick={() => setEdit(true)} aria-label="Edit profile"><Pencil /></Button>
          </div>
          <div className="mt-5 grid grid-cols-3 gap-2 text-center">
            <div className="rounded-xl bg-white/15 p-2"><p className="text-lg font-extrabold">{orders.length}</p><p className="text-[11px] text-white/80">Orders</p></div>
            <div className="rounded-xl bg-white/15 p-2"><p className="text-lg font-extrabold">{formatINR(spent)}</p><p className="text-[11px] text-white/80">Spent</p></div>
            <div className="rounded-xl bg-white/15 p-2"><p className="text-lg font-extrabold">{requests.length}</p><p className="text-[11px] text-white/80">Requests</p></div>
          </div>
        </div>
        <div className="grid gap-2 p-4 text-sm">
          <p className="flex items-center gap-2"><Mail className="size-4 text-muted-foreground" />{me.email}</p>
          <p className="flex items-center gap-2"><Phone className="size-4 text-muted-foreground" />{me.phone}</p>
          <p className="flex items-start gap-2"><MapPin className="mt-0.5 size-4 text-muted-foreground" />{me.address}, {me.city} {me.pincode}</p>
        </div>
      </Card>

      <div className="mt-4 grid gap-2 sm:grid-cols-2">
        {links.map((l) => (
          <Link key={l.to} to={l.to} className="flex items-center gap-3 rounded-2xl border bg-white p-4 hover:shadow-[var(--shadow-soft)]">
            <span className="flex size-10 items-center justify-center rounded-xl bg-violet-50"><l.icon className="size-5 text-primary" /></span>
            <span className="flex-1"><span className="block text-sm font-bold">{l.label}</span><span className="block text-xs text-muted-foreground">{l.meta}</span></span>
            <ChevronRight className="size-4 text-muted-foreground" />
          </Link>
        ))}
      </div>

      <Card className="mt-4 p-4">
        <p className="mb-3 flex items-center gap-2 font-bold"><GraduationCap className="size-5 text-primary" /> Children</p>
        <ul className="grid gap-2">
          {me.children.map((ch) => (
            <li key={ch.name} className="flex items-center gap-3 rounded-xl bg-muted/60 p-3">
              <Avatar name={ch.name} className="size-9 text-xs" />
              <span className="text-sm"><b>{ch.name}</b> · {ch.schoolClass}<span className="block text-xs text-muted-foreground">{ch.school}</span></span>
              <Button variant="link" size="sm" className="ml-auto" asChild>
                <Link to={`/catalogue?q=${encodeURIComponent(ch.schoolClass)}`}>Projects</Link>
              </Button>
            </li>
          ))}
        </ul>
      </Card>

      <Button variant="outline" className="mt-4 w-full" onClick={() => { a.setRole("guest"); nav("/"); toast("Signed out of demo account", { tone: "info" }); }}>
        <LogOut /> Sign out (switch to guest)
      </Button>

      <Dialog open={edit} onOpenChange={setEdit}>
        <DialogContent>
          <DialogHeader><DialogTitle>Edit profile</DialogTitle></DialogHeader>
          <form
            className="grid gap-3"
            onSubmit={(e) => {
              e.preventDefault();
              a.updateCustomer(draft);
              setEdit(false);
              toast("Profile updated");
            }}
          >
            <Field label="Full name"><Input value={draft.name} onChange={(e) => setDraft({ ...draft, name: e.target.value })} required /></Field>
            <Field label="Email"><Input type="email" value={draft.email} onChange={(e) => setDraft({ ...draft, email: e.target.value })} /></Field>
            <Field label="Address"><Input value={draft.address} onChange={(e) => setDraft({ ...draft, address: e.target.value })} /></Field>
            <div className="grid grid-cols-2 gap-3">
              <Field label="City">
                <NativeSelect value={draft.city} onChange={(e) => setDraft({ ...draft, city: e.target.value as City })}>{CITIES.map((c) => <option key={c}>{c}</option>)}</NativeSelect>
              </Field>
              <Field label="PIN code"><Input inputMode="numeric" value={draft.pincode} onChange={(e) => setDraft({ ...draft, pincode: e.target.value })} /></Field>
            </div>
            <Button type="submit" className="mt-2">Save changes</Button>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
