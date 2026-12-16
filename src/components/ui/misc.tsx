import * as React from "react";
import * as P from "@radix-ui/react-progress";
import { cn, initials } from "@/lib/utils";

export const Separator = ({ className }: { className?: string }) => <div role="separator" className={cn("h-px w-full bg-border", className)} />;

export function Progress({ value, className }: { value: number; className?: string }) {
  return (
    <P.Root value={value} className={cn("relative h-2 w-full overflow-hidden rounded-full bg-muted", className)}>
      <P.Indicator className="h-full bg-gradient-to-r from-violet-600 to-blue-600 transition-all" style={{ width: `${value}%` }} />
    </P.Root>
  );
}

const avatarColors = ["bg-violet-100 text-violet-700", "bg-blue-100 text-blue-700", "bg-pink-100 text-pink-700", "bg-emerald-100 text-emerald-700", "bg-amber-100 text-amber-800", "bg-cyan-100 text-cyan-800"];
export function Avatar({ name, className }: { name: string; className?: string }) {
  const c = avatarColors[[...name].reduce((a, ch) => a + ch.charCodeAt(0), 0) % avatarColors.length];
  return (
    <span className={cn("inline-flex size-10 shrink-0 items-center justify-center rounded-full text-sm font-bold", c, className)} aria-hidden>
      {initials(name)}
    </span>
  );
}

export function Skeleton({ className }: { className?: string }) {
  return <div className={cn("animate-pulse rounded-xl bg-muted", className)} />;
}

export function Table({ className, ...p }: React.TableHTMLAttributes<HTMLTableElement>) {
  return (
    <div className="w-full overflow-x-auto">
      <table className={cn("w-full text-sm", className)} {...p} />
    </div>
  );
}
export const Th = ({ className, ...p }: React.ThHTMLAttributes<HTMLTableCellElement>) => (
  <th className={cn("whitespace-nowrap border-b px-3 py-2.5 text-left text-xs font-semibold text-muted-foreground", className)} {...p} />
);
export const Td = ({ className, ...p }: React.TdHTMLAttributes<HTMLTableCellElement>) => (
  <td className={cn("border-b px-3 py-3 align-middle", className)} {...p} />
);
