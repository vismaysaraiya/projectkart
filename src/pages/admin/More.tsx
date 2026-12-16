import { Link } from "react-router-dom";
import { ChevronRight } from "lucide-react";
import { SIDEBAR_NAV } from "@/components/layout/nav-config";
import { PageHeader } from "@/components/shared/bits";

/** Mobile overflow menu for admin sections not in the bottom bar. */
export default function AdminMore() {
  const items = (SIDEBAR_NAV.admin ?? []).filter((i) => i.to !== "/admin");
  return (
    <div>
      <PageHeader title="Admin menu" />
      <div className="grid gap-2 sm:grid-cols-2">
        {items.map((it) => (
          <Link key={it.to} to={it.to} className="flex items-center gap-3 rounded-2xl border bg-white p-4 hover:shadow-[var(--shadow-soft)]">
            <span className="flex size-10 items-center justify-center rounded-xl bg-violet-50"><it.icon className="size-5 text-primary" /></span>
            <span className="flex-1 text-sm font-bold">{it.label}</span>
            <ChevronRight className="size-4 text-muted-foreground" />
          </Link>
        ))}
      </div>
    </div>
  );
}
