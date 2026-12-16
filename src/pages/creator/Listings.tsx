import * as React from "react";
import { Link } from "react-router-dom";
import { Boxes, Eye, Pencil, Plus, Trash2 } from "lucide-react";
import { useActions, useStore } from "@/store/AppStore";
import { EmptyState, PageHeader, Rating, StatusBadge } from "@/components/shared/bits";
import { ProjectImage } from "@/components/shared/ProjectImage";
import { Button } from "@/components/ui/button";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useToast } from "@/components/ui/toast";
import { formatINR } from "@/lib/utils";

export default function CreatorListings() {
  const s = useStore();
  const a = useActions();
  const toast = useToast();
  const [tab, setTab] = React.useState("all");
  const [del, setDel] = React.useState<string | null>(null);
  const mine = s.projects.filter((p) => p.creatorId === s.currentCreatorId).sort((x, y) => y.createdAt.localeCompare(x.createdAt));
  const list = tab === "all" ? mine : mine.filter((p) => p.approvalStatus === tab);
  const count = (st: string) => mine.filter((p) => p.approvalStatus === st).length;
  const target = mine.find((p) => p.id === del);

  return (
    <div>
      <PageHeader title="My listings" subtitle={`${mine.length} projects`} action={<Button size="sm" asChild><Link to="/creator/listings/new"><Plus /> Add</Link></Button>} />
      <Tabs value={tab} onValueChange={setTab}>
        <TabsList className="mb-4 max-w-lg">
          <TabsTrigger value="all">All ({mine.length})</TabsTrigger>
          <TabsTrigger value="Approved">Live ({count("Approved")})</TabsTrigger>
          <TabsTrigger value="Pending">Pending ({count("Pending")})</TabsTrigger>
          <TabsTrigger value="Rejected">Rejected ({count("Rejected")})</TabsTrigger>
        </TabsList>
      </Tabs>
      {list.length ? (
        <div className="grid gap-3 md:grid-cols-2">
          {list.map((p) => (
            <div key={p.id} className="flex gap-3 rounded-2xl border bg-white p-3">
              <span className="size-20 shrink-0 overflow-hidden rounded-xl"><ProjectImage image={p.image} categoryId={p.categoryId} size="sm" /></span>
              <div className="min-w-0 flex-1">
                <div className="flex items-start justify-between gap-2">
                  <p className="line-clamp-2 text-sm font-bold">{p.name}</p>
                  <StatusBadge status={p.approvalStatus} />
                </div>
                <p className="text-xs text-muted-foreground">{s.categories.find((c) => c.id === p.categoryId)?.name} · {p.schoolClass}</p>
                <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs">
                  <span className="text-sm font-extrabold">{formatINR(p.price)}</span>
                  <StatusBadge status={p.stockStatus} />
                  <Rating value={p.rating} count={p.reviewCount} />
                  <span className="text-muted-foreground">{p.sold} sold</span>
                </div>
                <div className="mt-2 flex gap-1">
                  <Button size="sm" variant="secondary" asChild><Link to={`/creator/listings/${p.id}/edit`}><Pencil /> Edit</Link></Button>
                  <Button size="sm" variant="ghost" asChild><Link to={`/project/${p.id}`}><Eye /> View</Link></Button>
                  <Button size="sm" variant="ghost" className="ml-auto text-destructive" onClick={() => setDel(p.id)} aria-label={`Delete ${p.name}`}><Trash2 /></Button>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <EmptyState icon={Boxes} title="No listings here" text="Add a project to start selling." action={<Button asChild><Link to="/creator/listings/new">Add project</Link></Button>} />
      )}
      <Dialog open={!!target} onOpenChange={(o) => !o && setDel(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete “{target?.name}”?</DialogTitle>
            <DialogDescription>It will be removed from the catalogue. Past orders are not affected.</DialogDescription>
          </DialogHeader>
          <div className="flex gap-2">
            <Button variant="destructive" className="flex-1" onClick={() => { if (target) a.deleteProject(target.id); setDel(null); toast("Listing deleted", { tone: "info" }); }}>Delete</Button>
            <Button variant="outline" className="flex-1" onClick={() => setDel(null)}>Cancel</Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
