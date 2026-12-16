import * as React from "react";
import { Link } from "react-router-dom";
import { BadgeCheck, MapPin, Search } from "lucide-react";
import { useActions, useStore } from "@/store/AppStore";
import { creatorFinance } from "@/store/selectors";
import { PageHeader, Rating, StatusBadge } from "@/components/shared/bits";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Avatar } from "@/components/ui/misc";
import { useToast } from "@/components/ui/toast";
import { formatINR } from "@/lib/utils";

export default function AdminCreators() {
  const s = useStore();
  const a = useActions();
  const toast = useToast();
  const [q, setQ] = React.useState("");
  const list = s.creators.filter((c) => `${c.name} ${c.studio} ${c.city}`.toLowerCase().includes(q.toLowerCase()));

  return (
    <div>
      <PageHeader title="Creators" subtitle={`${s.creators.length} creators · ${s.creators.filter((c) => c.status === "Active").length} active`} />
      <div className="relative mb-4">
        <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
        <Input className="pl-9" placeholder="Search studio, name or city" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search creators" />
      </div>
      <div className="grid gap-3 md:grid-cols-2">
        {list.map((c) => {
          const fin = creatorFinance(s, c.id);
          const listings = s.projects.filter((p) => p.creatorId === c.id);
          return (
            <Card key={c.id} className="p-4">
              <div className="flex items-start gap-3">
                <Avatar name={c.name} className="size-12" />
                <div className="min-w-0 flex-1">
                  <p className="flex items-center gap-1 font-bold">{c.studio} {c.verified && <BadgeCheck className="size-4 text-blue-600" aria-label="Verified" />}</p>
                  <p className="text-xs text-muted-foreground">{c.name} · <MapPin className="inline size-3" /> {c.area}, {c.city}</p>
                  <Rating value={c.rating} count={c.reviews} />
                </div>
                <StatusBadge status={c.status} />
              </div>
              <div className="mt-3 grid grid-cols-3 gap-2 text-center text-xs">
                <div className="rounded-xl bg-muted/70 p-2"><p className="text-sm font-extrabold">{listings.length}</p>Listings</div>
                <div className="rounded-xl bg-muted/70 p-2"><p className="text-sm font-extrabold">{fin.orders.length}</p>Orders</div>
                <div className="rounded-xl bg-muted/70 p-2"><p className="text-sm font-extrabold">{formatINR(fin.earned)}</p>Earned</div>
              </div>
              <div className="mt-3 flex flex-wrap gap-2">
                <Button size="sm" variant={c.verified ? "outline" : "secondary"} onClick={() => { a.updateCreator({ ...c, verified: !c.verified }); toast(c.verified ? "Verification removed" : `${c.studio} verified`); }}>
                  <BadgeCheck /> {c.verified ? "Unverify" : "Verify"}
                </Button>
                <Button size="sm" variant="ghost" className={c.status === "Active" ? "text-destructive" : ""} onClick={() => { a.updateCreator({ ...c, status: c.status === "Active" ? "Suspended" : "Active" }); toast(c.status === "Active" ? `${c.studio} suspended — listings hidden` : `${c.studio} reactivated`, { tone: "info" }); }}>
                  {c.status === "Active" ? "Suspend" : "Reactivate"}
                </Button>
                <Button size="sm" variant="ghost" className="ml-auto" asChild><Link to={`/creators/${c.id}`}>Store</Link></Button>
              </div>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
