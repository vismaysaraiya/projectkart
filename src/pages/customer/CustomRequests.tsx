import { Link } from "react-router-dom";
import { ChevronRight, MessageSquare, Plus, Calendar, IndianRupee } from "lucide-react";
import { useStore } from "@/store/AppStore";
import { EmptyState, PageHeader, StatusBadge } from "@/components/shared/bits";
import { Button } from "@/components/ui/button";
import { iconByName, pastel } from "@/lib/palette";
import { formatDate, formatINR } from "@/lib/utils";

export default function CustomRequests() {
  const s = useStore();
  const mine = s.requests.filter((r) => r.customerId === s.currentCustomerId).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  return (
    <div>
      <PageHeader
        title="Custom project requests"
        subtitle="Describe what you need; creators reply with quotations."
        action={<Button asChild size="sm"><Link to="/custom-requests/new"><Plus /> New</Link></Button>}
      />
      {mine.length ? (
        <div className="grid gap-3 md:grid-cols-2">
          {mine.map((r) => {
            const cat = s.categories.find((c) => c.id === r.categoryId);
            const Icon = iconByName(cat?.icon ?? "Sparkles");
            const p = pastel(cat?.color ?? "violet");
            const quotes = s.quotations.filter((q) => q.requestId === r.id);
            const best = quotes.length ? Math.min(...quotes.map((q) => q.price)) : 0;
            return (
              <Link key={r.id} to={`/custom-requests/${r.id}`} className="flex gap-3 rounded-2xl border bg-white p-4 transition hover:shadow-[var(--shadow-lift)]">
                <span className={`flex size-12 shrink-0 items-center justify-center rounded-xl ${p.tint}`}><Icon className={`size-6 ${p.ink}`} /></span>
                <span className="min-w-0 flex-1">
                  <span className="flex items-start justify-between gap-2">
                    <span className="line-clamp-2 text-sm font-bold">{r.title}</span>
                    <StatusBadge status={r.status} />
                  </span>
                  <span className="mt-1 flex flex-wrap gap-x-3 gap-y-0.5 text-xs text-muted-foreground">
                    <span className="flex items-center gap-1"><IndianRupee className="size-3" />{formatINR(r.budgetMin)}–{formatINR(r.budgetMax)}</span>
                    <span className="flex items-center gap-1"><Calendar className="size-3" />Need by {formatDate(r.neededBy)}</span>
                  </span>
                  {r.status === "Open" ? (
                    <span className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-violet-50 px-2.5 py-1 text-xs font-bold text-violet-800">
                      <MessageSquare className="size-3.5" /> {quotes.length} quotation{quotes.length === 1 ? "" : "s"}{best ? ` · from ${formatINR(best)}` : ""}
                    </span>
                  ) : r.orderId ? (
                    <span className="mt-2 block text-xs font-semibold text-emerald-700">Order {r.orderId} placed</span>
                  ) : null}
                </span>
                <ChevronRight className="size-5 self-center text-muted-foreground" />
              </Link>
            );
          })}
        </div>
      ) : (
        <EmptyState icon={MessageSquare} title="No requests yet" text="Post your first custom project request and receive quotes from creators." action={<Button asChild><Link to="/custom-requests/new">Post a request</Link></Button>} />
      )}
    </div>
  );
}
