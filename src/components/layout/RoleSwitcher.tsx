import * as React from "react";
import { useNavigate } from "react-router-dom";
import { Check, RefreshCw, ShieldCheck, Store, UserRound, Eye, ChevronDown } from "lucide-react";
import type { Role } from "@/data/types";
import { useActions, useStore } from "@/store/AppStore";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Switch } from "@/components/ui/switch";
import { NativeSelect } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/toast";
import { ROLE_HOME } from "./nav-config";
import { cn } from "@/lib/utils";

const ROLES: { role: Role; title: string; text: string; icon: typeof Eye; tone: string }[] = [
  { role: "guest", title: "Guest", text: "Browse without signing in", icon: Eye, tone: "bg-slate-100 text-slate-700" },
  { role: "customer", title: "Parent / Customer", text: "Shop, request & track orders", icon: UserRound, tone: "bg-violet-100 text-violet-700" },
  { role: "creator", title: "Creator / Seller", text: "List projects, quote & earn", icon: Store, tone: "bg-blue-100 text-blue-700" },
  { role: "admin", title: "Admin", text: "Approve, manage & report", icon: ShieldCheck, tone: "bg-emerald-100 text-emerald-700" },
];

export const roleLabel = (r: Role) => ROLES.find((x) => x.role === r)!.title;

export function RoleSwitcher({ compact }: { compact?: boolean }) {
  const s = useStore();
  const a = useActions();
  const nav = useNavigate();
  const toast = useToast();
  const [open, setOpen] = React.useState(false);
  const [confirmReset, setConfirmReset] = React.useState(false);
  const current = ROLES.find((r) => r.role === s.role)!;
  const Icon = current.icon;

  const pick = (role: Role) => {
    a.setRole(role);
    setOpen(false);
    nav(ROLE_HOME[role]);
    toast(`Switched to ${roleLabel(role)} view`, { tone: "info" });
  };

  return (
    <Dialog open={open} onOpenChange={(o) => { setOpen(o); setConfirmReset(false); }}>
      <DialogTrigger asChild>
        <button
          className={cn(
            "inline-flex h-9 items-center gap-1.5 rounded-full border border-violet-200 bg-violet-50 pl-1 pr-2.5 text-xs font-bold text-violet-800 hover:bg-violet-100 cursor-pointer",
          )}
          aria-label={`Demo role: ${current.title}. Switch role`}
        >
          <span className={cn("flex size-7 items-center justify-center rounded-full", current.tone)}>
            <Icon className="size-3.5" />
          </span>
          {!compact && <span className="hidden sm:inline">{current.title.split(" /")[0]}</span>}
          <ChevronDown className="size-3.5" />
        </button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Demo role switcher</DialogTitle>
          <DialogDescription>Jump between experiences. No sign-up needed — every account is mock data.</DialogDescription>
        </DialogHeader>
        <div className="grid gap-2">
          {ROLES.map((r) => {
            const RI = r.icon;
            const active = r.role === s.role;
            return (
              <button
                key={r.role}
                onClick={() => pick(r.role)}
                className={cn(
                  "flex items-center gap-3 rounded-2xl border p-3 text-left transition hover:border-violet-300 hover:bg-violet-50/50 cursor-pointer",
                  active && "border-violet-500 bg-violet-50 ring-2 ring-violet-200",
                )}
              >
                <span className={cn("flex size-10 items-center justify-center rounded-xl", r.tone)}>
                  <RI className="size-5" />
                </span>
                <span className="flex-1">
                  <span className="block text-sm font-bold">{r.title}</span>
                  <span className="block text-xs text-muted-foreground">{r.text}</span>
                </span>
                {active && <Check className="size-5 text-violet-600" />}
              </button>
            );
          })}
        </div>

        <div className="mt-5 grid gap-4 rounded-2xl bg-muted p-4">
          <p className="text-xs font-bold text-muted-foreground">Demo accounts & settings</p>
          <label className="grid gap-1.5 text-sm">
            <span className="text-[13px] font-semibold">Signed-in parent</span>
            <NativeSelect value={s.currentCustomerId} onChange={(e) => a.setCurrentCustomer(e.target.value)}>
              {s.customers.map((c) => <option key={c.id} value={c.id}>{c.name} · {c.city}</option>)}
            </NativeSelect>
          </label>
          <label className="grid gap-1.5 text-sm">
            <span className="text-[13px] font-semibold">Signed-in creator</span>
            <NativeSelect value={s.currentCreatorId} onChange={(e) => a.setCurrentCreator(e.target.value)}>
              {s.creators.map((c) => <option key={c.id} value={c.id}>{c.studio} · {c.city}</option>)}
            </NativeSelect>
          </label>
          <div className="flex items-center justify-between gap-3">
            <span>
              <span className="block text-[13px] font-semibold">Cash on Delivery</span>
              <span className="block text-xs text-muted-foreground">Show COD at checkout</span>
            </span>
            <Switch checked={s.settings.codEnabled} onCheckedChange={(v) => a.updateSettings({ codEnabled: v })} aria-label="Enable cash on delivery" />
          </div>
          {!confirmReset ? (
            <Button variant="outline" size="sm" onClick={() => setConfirmReset(true)}>
              <RefreshCw /> Reset demo data
            </Button>
          ) : (
            <div className="rounded-xl border border-red-200 bg-white p-3">
              <p className="text-sm font-semibold">Reset everything?</p>
              <p className="mb-3 text-xs text-muted-foreground">Clears your cart, new orders, listings and settings saved in this browser.</p>
              <div className="flex gap-2">
                <Button variant="destructive" size="sm" onClick={() => { a.resetDemo(); setOpen(false); nav("/"); toast("Demo data reset"); }}>Yes, reset</Button>
                <Button variant="ghost" size="sm" onClick={() => setConfirmReset(false)}>Cancel</Button>
              </div>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
