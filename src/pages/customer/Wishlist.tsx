import { Link } from "react-router-dom";
import { Heart } from "lucide-react";
import { useStore } from "@/store/AppStore";
import { ProjectCard } from "@/components/shared/ProjectCard";
import { EmptyState, PageHeader } from "@/components/shared/bits";
import { Button } from "@/components/ui/button";

export default function Wishlist() {
  const s = useStore();
  const items = s.wishlist.map((id) => s.projects.find((p) => p.id === id)).filter((p) => p && p.approvalStatus === "Approved");
  return (
    <div>
      <PageHeader title="Wishlist" subtitle={`${items.length} saved project${items.length === 1 ? "" : "s"}`} back />
      {items.length ? (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:gap-4 lg:grid-cols-4">
          {items.map((p) => p && <ProjectCard key={p.id} project={p} />)}
        </div>
      ) : (
        <EmptyState icon={Heart} title="Nothing saved yet" text="Tap the heart on any project to save it for later." action={<Button asChild><Link to="/catalogue">Explore projects</Link></Button>} />
      )}
    </div>
  );
}
