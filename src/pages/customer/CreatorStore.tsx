import { Link, useParams } from "react-router-dom";
import { BadgeCheck, Calendar, MapPin, SearchX, Store, Wand2 } from "lucide-react";
import { useStore } from "@/store/AppStore";
import { visibleProjects } from "@/store/selectors";
import { ProjectCard } from "@/components/shared/ProjectCard";
import { EmptyState, PageHeader, Rating } from "@/components/shared/bits";
import { Avatar } from "@/components/ui/misc";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { formatDate } from "@/lib/utils";

export default function CreatorStore() {
  const { id } = useParams();
  const s = useStore();
  const c = s.creators.find((x) => x.id === id);
  if (!c) return <EmptyState icon={SearchX} title="Creator not found" />;
  const list = visibleProjects(s).filter((p) => p.creatorId === c.id);
  return (
    <div>
      <PageHeader title={c.studio} back />
      <div className="overflow-hidden rounded-[28px] border bg-white">
        <div className="h-24 bg-gradient-to-r from-violet-200 via-indigo-100 to-blue-200 md:h-32" />
        <div className="-mt-10 flex flex-col gap-3 p-4 md:flex-row md:items-end md:p-6">
          <Avatar name={c.name} className="size-20 text-2xl ring-4 ring-white" />
          <div className="flex-1">
            <h2 className="flex items-center gap-1.5 text-xl font-extrabold">{c.studio} {c.verified && <BadgeCheck className="size-5 text-blue-600" aria-label="Verified creator" />}</h2>
            <p className="text-sm text-muted-foreground">by {c.name}</p>
            <div className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground">
              <span className="flex items-center gap-1"><MapPin className="size-3.5" />{c.area}, {c.city}</span>
              <span className="flex items-center gap-1"><Calendar className="size-3.5" />Selling since {formatDate(c.joined)}</span>
              <Rating value={c.rating} count={c.reviews} />
            </div>
          </div>
          <Button variant="outline" asChild><Link to="/custom-requests/new"><Wand2 /> Request a custom project</Link></Button>
        </div>
        <div className="border-t px-4 py-4 md:px-6">
          <p className="text-sm">{c.bio}</p>
          <div className="mt-2 flex flex-wrap gap-1.5">{c.specialties.map((sp) => <Badge key={sp} variant="blue">{sp}</Badge>)}</div>
        </div>
      </div>
      <h3 className="mb-3 mt-8 flex items-center gap-2 text-lg font-extrabold"><Store className="size-5" /> {list.length} projects</h3>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:gap-4 lg:grid-cols-4">
        {list.map((p) => <ProjectCard key={p.id} project={p} />)}
      </div>
    </div>
  );
}
