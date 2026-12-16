import { Link } from "react-router-dom";
import { Heart, MapPin, Plus, Check } from "lucide-react";
import type { Project } from "@/data/types";
import { useActions, useStore } from "@/store/AppStore";
import { useToast } from "@/components/ui/toast";
import { ProjectImage } from "./ProjectImage";
import { Rating } from "./bits";
import { cn, formatINR } from "@/lib/utils";

export function ProjectCard({ project, className }: { project: Project; className?: string }) {
  const s = useStore();
  const a = useActions();
  const toast = useToast();
  const creator = s.creators.find((c) => c.id === project.creatorId);
  const wished = s.wishlist.includes(project.id);
  const inCart = s.cart.some((c) => c.projectId === project.id);
  const off = project.mrp ? Math.round(((project.mrp - project.price) / project.mrp) * 100) : 0;
  const unavailable = project.stockStatus === "Out of Stock";

  return (
    <div className={cn("group relative flex flex-col overflow-hidden rounded-2xl border bg-white shadow-[var(--shadow-soft)] transition hover:-translate-y-0.5 hover:shadow-[var(--shadow-lift)]", className)}>
      <Link to={`/project/${project.id}`} className="relative block aspect-[4/3.4] overflow-hidden">
        <ProjectImage image={project.image} categoryId={project.categoryId} label={project.name} className="transition duration-300 group-hover:scale-[1.03]" />
        <div className="absolute left-2 top-2 flex flex-wrap gap-1">
          {project.projectType === "Customizable" && <span className="rounded-full bg-white/90 px-2 py-0.5 text-[10px] font-bold text-violet-700 shadow-sm">Customizable</span>}
          {off > 0 && <span className="rounded-full bg-blue-600 px-2 py-0.5 text-[10px] font-bold text-white">{off}% off</span>}
        </div>
      </Link>
      <button
        onClick={() => {
          a.toggleWishlist(project.id);
          toast(wished ? "Removed from wishlist" : "Saved to wishlist", { tone: "info" });
        }}
        className="absolute right-2 top-2 flex size-8 items-center justify-center rounded-full bg-white/90 shadow-sm hover:scale-105 cursor-pointer"
        aria-label={wished ? "Remove from wishlist" : "Add to wishlist"}
        aria-pressed={wished}
      >
        <Heart className={cn("size-4", wished ? "fill-rose-500 text-rose-500" : "text-slate-600")} />
      </button>
      <div className="flex flex-1 flex-col gap-1 p-3">
        <div className="flex items-center justify-between gap-2 text-[11px] text-muted-foreground">
          <span className="truncate font-medium">{project.schoolClass}</span>
          <Rating value={project.rating} count={project.reviewCount} />
        </div>
        <Link to={`/project/${project.id}`} className="line-clamp-2 text-[13.5px] font-bold leading-snug hover:text-primary md:text-sm">
          {project.name}
        </Link>
        {creator && (
          <p className="flex items-center gap-1 truncate text-[11px] text-muted-foreground">
            <MapPin className="size-3 shrink-0" />
            <span className="truncate">{creator.studio} · {creator.city}</span>
          </p>
        )}
        <div className="mt-auto flex items-end justify-between gap-2 pt-2">
          <div className="leading-tight">
            <p className="text-base font-extrabold">{formatINR(project.price)}</p>
            {project.mrp && <p className="text-[11px] text-muted-foreground line-through">{formatINR(project.mrp)}</p>}
          </div>
          <button
            disabled={unavailable}
            onClick={() => {
              a.addToCart(project.id);
              toast("Added to cart", { description: project.name });
            }}
            className={cn(
              "flex h-9 items-center gap-1 rounded-full px-3 text-xs font-bold transition active:scale-95 disabled:opacity-40 cursor-pointer",
              inCart ? "bg-emerald-50 text-emerald-700" : "bg-primary text-white hover:bg-violet-800",
            )}
            aria-label={`Add ${project.name} to cart`}
          >
            {inCart ? <Check className="size-3.5" /> : <Plus className="size-3.5" />}
            {inCart ? "Added" : "Add"}
          </button>
        </div>
      </div>
    </div>
  );
}
