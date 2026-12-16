import * as React from "react";
import { Link } from "react-router-dom";
import { Check, Eye, ShieldCheck, X } from "lucide-react";
import { useActions, useStore } from "@/store/AppStore";
import { EmptyState, PageHeader, StatusBadge } from "@/components/shared/bits";
import { ProjectImage } from "@/components/shared/ProjectImage";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useToast } from "@/components/ui/toast";
import { formatDate, formatINR } from "@/lib/utils";

export default function AdminApprovals() {
  const s = useStore();
  const a = useActions();
  const toast = useToast();
  const [tab, setTab] = React.useState<"Pending" | "Approved" | "Rejected">("Pending");
  const list = s.projects.filter((p) => p.approvalStatus === tab).sort((x, y) => y.createdAt.localeCompare(x.createdAt));
  const count = (st: string) => s.projects.filter((p) => p.approvalStatus === st).length;

  return (
    <div>
      <PageHeader title="Project approval" subtitle="Review new listings before they appear in the catalogue." />
      <Tabs value={tab} onValueChange={(v) => setTab(v as typeof tab)}>
        <TabsList className="mb-4 max-w-md">
          <TabsTrigger value="Pending">Pending ({count("Pending")})</TabsTrigger>
          <TabsTrigger value="Approved">Approved ({count("Approved")})</TabsTrigger>
          <TabsTrigger value="Rejected">Rejected ({count("Rejected")})</TabsTrigger>
        </TabsList>
      </Tabs>
      {list.length ? (
        <div className="grid gap-3">
          {list.map((p) => {
            const creator = s.creators.find((c) => c.id === p.creatorId);
            const cat = s.categories.find((c) => c.id === p.categoryId);
            return (
              <Card key={p.id} className="flex flex-col gap-4 p-4 sm:flex-row">
                <span className="aspect-[4/3] w-full shrink-0 overflow-hidden rounded-xl sm:size-28 sm:aspect-auto"><ProjectImage image={p.image} categoryId={p.categoryId} size="md" /></span>
                <div className="min-w-0 flex-1">
                  <div className="flex items-start justify-between gap-2">
                    <p className="font-bold">{p.name}</p>
                    <StatusBadge status={p.approvalStatus} />
                  </div>
                  <p className="text-xs text-muted-foreground">{creator?.studio} ({creator?.city}) · {cat?.name} · {p.schoolClass} · submitted {formatDate(p.createdAt)}</p>
                  <p className="mt-2 line-clamp-2 text-sm text-foreground/85">{p.description}</p>
                  <div className="mt-2 flex flex-wrap gap-1.5 text-xs">
                    <span className="rounded-full bg-muted px-2 py-0.5 font-bold">{formatINR(p.price)}</span>
                    <span className="rounded-full bg-muted px-2 py-0.5">{p.projectType}</span>
                    <span className="rounded-full bg-muted px-2 py-0.5">{p.difficulty}</span>
                    <span className="rounded-full bg-muted px-2 py-0.5">{p.deliveryMethod}</span>
                    <span className="rounded-full bg-muted px-2 py-0.5">{p.prepTimeDays} days prep</span>
                  </div>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {p.approvalStatus !== "Approved" && <Button size="sm" variant="success" onClick={() => { a.setApproval(p.id, "Approved"); toast("Approved — now live in catalogue", { description: p.name }); }}><Check /> Approve</Button>}
                    {p.approvalStatus !== "Rejected" && <Button size="sm" variant="outline" className="text-destructive" onClick={() => { a.setApproval(p.id, "Rejected"); toast("Listing rejected", { tone: "info", description: p.name }); }}><X /> Reject</Button>}
                    <Button size="sm" variant="ghost" asChild><Link to={`/project/${p.id}`}><Eye /> Preview</Link></Button>
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      ) : (
        <EmptyState icon={ShieldCheck} title={tab === "Pending" ? "No projects waiting" : `No ${tab.toLowerCase()} projects`} text={tab === "Pending" ? "Switch to the creator view and add a project to see it here." : undefined} />
      )}
    </div>
  );
}
