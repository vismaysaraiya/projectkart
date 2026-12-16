import * as React from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowLeft, Star, type LucideIcon } from "lucide-react";
import type { OrderStatus } from "@/data/types";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

export function Rating({ value, count, className }: { value: number; count?: number; className?: string }) {
  if (!value) return <span className={cn("text-xs text-muted-foreground", className)}>New</span>;
  return (
    <span className={cn("inline-flex items-center gap-1 text-xs font-semibold", className)}>
      <Star className="size-3.5 fill-amber-400 text-amber-400" />
      {value.toFixed(1)}
      {count !== undefined && <span className="font-normal text-muted-foreground">({count})</span>}
    </span>
  );
}

const statusTone: Record<string, React.ComponentProps<typeof Badge>["variant"]> = {
  Placed: "blue", Confirmed: "default", "In Progress": "amber", Shipped: "blue", "Ready for Pickup": "default",
  Delivered: "green", "Picked Up": "green", Cancelled: "red",
  Approved: "green", Pending: "amber", Rejected: "red",
  Open: "blue", Accepted: "default", Ordered: "green", Closed: "gray",
  Paid: "green", Processing: "amber", Requested: "blue", Refunded: "gray", "Pending (COD)": "amber",
  Active: "green", Suspended: "red", Blocked: "red", Submitted: "blue", Declined: "gray",
  "In Stock": "green", "Low Stock": "amber", "Made to Order": "default", "Out of Stock": "red",
};
export function StatusBadge({ status, className }: { status: OrderStatus | string; className?: string }) {
  return <Badge variant={statusTone[status] ?? "gray"} className={className}>{status}</Badge>;
}

export function PageHeader({ title, subtitle, back, action, className }: { title: string; subtitle?: React.ReactNode; back?: boolean | string; action?: React.ReactNode; className?: string }) {
  const nav = useNavigate();
  return (
    <div className={cn("mb-4 flex items-start gap-3 md:mb-6", className)}>
      {back && (
        <button
          onClick={() => (typeof back === "string" ? nav(back) : nav(-1))}
          className="mt-0.5 inline-flex size-9 shrink-0 items-center justify-center rounded-full border bg-white hover:bg-muted cursor-pointer"
          aria-label="Go back"
        >
          <ArrowLeft className="size-4" />
        </button>
      )}
      <div className="min-w-0 flex-1">
        <h1 className="text-xl font-extrabold tracking-tight md:text-2xl">{title}</h1>
        {subtitle && <p className="mt-0.5 text-sm text-muted-foreground">{subtitle}</p>}
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
}

export function EmptyState({ icon: Icon, title, text, action }: { icon: LucideIcon; title: string; text?: string; action?: React.ReactNode }) {
  return (
    <div className="flex flex-col items-center rounded-3xl border border-dashed bg-muted/40 px-6 py-12 text-center">
      <span className="mb-3 flex size-14 items-center justify-center rounded-2xl bg-white shadow-sm">
        <Icon className="size-6 text-primary" />
      </span>
      <p className="font-bold">{title}</p>
      {text && <p className="mt-1 max-w-xs text-sm text-muted-foreground">{text}</p>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}

export function StatCard({ icon: Icon, label, value, hint, tone = "violet", to }: { icon: LucideIcon; label: string; value: React.ReactNode; hint?: React.ReactNode; tone?: "violet" | "blue" | "emerald" | "amber" | "pink"; to?: string }) {
  const tones = { violet: "bg-violet-100 text-violet-700", blue: "bg-blue-100 text-blue-700", emerald: "bg-emerald-100 text-emerald-700", amber: "bg-amber-100 text-amber-700", pink: "bg-pink-100 text-pink-700" };
  const body = (
    <div className="flex h-full flex-col gap-3 rounded-2xl border bg-white p-4 shadow-[var(--shadow-soft)] transition hover:shadow-[var(--shadow-lift)]">
      <span className={cn("flex size-9 items-center justify-center rounded-xl", tones[tone])}>
        <Icon className="size-[18px]" />
      </span>
      <div>
        <p className="text-xs font-medium text-muted-foreground">{label}</p>
        <p className="mt-0.5 text-xl font-extrabold tracking-tight md:text-2xl">{value}</p>
        {hint && <p className="mt-0.5 text-xs text-muted-foreground">{hint}</p>}
      </div>
    </div>
  );
  return to ? <Link to={to} className="block">{body}</Link> : body;
}

export function QtyStepper({ value, onChange, min = 1, max = 10 }: { value: number; onChange: (v: number) => void; min?: number; max?: number }) {
  return (
    <div className="inline-flex h-9 items-center rounded-full border bg-white">
      <button className="flex size-9 items-center justify-center rounded-full text-lg font-bold hover:bg-muted disabled:opacity-40 cursor-pointer" onClick={() => onChange(value - 1)} disabled={value <= min - 1} aria-label="Decrease quantity">−</button>
      <span className="w-7 text-center text-sm font-bold tabular-nums" aria-live="polite">{value}</span>
      <button className="flex size-9 items-center justify-center rounded-full text-lg font-bold hover:bg-muted disabled:opacity-40 cursor-pointer" onClick={() => onChange(value + 1)} disabled={value >= max} aria-label="Increase quantity">+</button>
    </div>
  );
}

export function SectionTitle({ title, to, linkText = "See all" }: { title: string; to?: string; linkText?: string }) {
  return (
    <div className="mb-3 flex items-end justify-between gap-3">
      <h2 className="text-lg font-extrabold tracking-tight md:text-xl">{title}</h2>
      {to && <Link to={to} className="text-sm font-semibold text-primary hover:underline">{linkText}</Link>}
    </div>
  );
}

export function DemoTag({ className }: { className?: string }) {
  return <Badge variant="demo" className={className}>Demo</Badge>;
}
