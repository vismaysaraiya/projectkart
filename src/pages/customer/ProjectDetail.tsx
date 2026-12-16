import * as React from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { BadgeCheck, Clock, GraduationCap, Heart, Layers, MapPin, PackageCheck, Share2, ShoppingCart, Store, Truck, Wand2, Zap, SearchX, Check } from "lucide-react";
import { useActions, useStore } from "@/store/AppStore";
import { visibleProjects } from "@/store/selectors";
import { ProjectImage } from "@/components/shared/ProjectImage";
import { ProjectCard } from "@/components/shared/ProjectCard";
import { EmptyState, QtyStepper, Rating, SectionTitle, StatusBadge } from "@/components/shared/bits";
import { Button } from "@/components/ui/button";
import { Avatar } from "@/components/ui/misc";
import { useToast } from "@/components/ui/toast";
import { cn, formatINR } from "@/lib/utils";

export default function ProjectDetail() {
  const { id } = useParams();
  const s = useStore();
  const a = useActions();
  const nav = useNavigate();
  const toast = useToast();
  const [qty, setQty] = React.useState(1);
  const project = s.projects.find((p) => p.id === id);

  if (!project) return <EmptyState icon={SearchX} title="Project not found" action={<Button asChild><Link to="/catalogue">Browse projects</Link></Button>} />;

  const creator = s.creators.find((c) => c.id === project.creatorId)!;
  const cat = s.categories.find((c) => c.id === project.categoryId);
  const wished = s.wishlist.includes(project.id);
  const similar = visibleProjects(s).filter((p) => p.categoryId === project.categoryId && p.id !== project.id).slice(0, 4);
  const off = project.mrp ? Math.round(((project.mrp - project.price) / project.mrp) * 100) : 0;
  const courier = project.deliveryMethod !== "Pickup";
  const pickup = project.deliveryMethod !== "Courier";
  const notApproved = project.approvalStatus !== "Approved";
  const disabled = project.stockStatus === "Out of Stock" || notApproved;

  const add = () => {
    a.addToCart(project.id, qty);
    toast(`Added ${qty} to cart`, { description: project.name });
  };
  const buyNow = () => {
    a.addToCart(project.id, qty);
    nav("/cart");
  };

  const specs = [
    { icon: GraduationCap, label: "Class", value: project.schoolClass },
    { icon: Layers, label: "Subject", value: project.subject },
    { icon: Zap, label: "Difficulty", value: project.difficulty },
    { icon: Clock, label: "Preparation", value: `${project.prepTimeDays} day${project.prepTimeDays > 1 ? "s" : ""}` },
    { icon: Wand2, label: "Type", value: project.projectType },
    { icon: Truck, label: "Delivery", value: project.deliveryMethod },
  ];

  return (
    <div className="pb-20 md:pb-0">
      <nav className="mb-3 flex items-center gap-1.5 text-xs text-muted-foreground" aria-label="Breadcrumb">
        <Link to="/" className="hover:text-foreground">Home</Link> /
        <Link to={`/catalogue?cat=${project.categoryId}`} className="hover:text-foreground">{cat?.name}</Link> /
        <span className="truncate text-foreground">{project.name}</span>
      </nav>
      {notApproved && (
        <div className="mb-4 rounded-2xl border border-amber-200 bg-amber-50 p-3 text-sm text-amber-900">
          This listing is <b>{project.approvalStatus.toLowerCase()}</b> and not visible to customers until an admin approves it.
        </div>
      )}
      <div className="grid gap-6 md:grid-cols-2 md:gap-10">
        <div className="relative -mx-4 md:mx-0">
          <div className="aspect-square overflow-hidden md:rounded-[28px] md:border">
            <ProjectImage image={project.image} categoryId={project.categoryId} size="lg" label={project.name} />
          </div>
          <div className="absolute right-3 top-3 flex gap-2">
            <button
              onClick={() => { a.toggleWishlist(project.id); toast(wished ? "Removed from wishlist" : "Saved to wishlist", { tone: "info" }); }}
              className="flex size-10 items-center justify-center rounded-full bg-white shadow cursor-pointer"
              aria-label={wished ? "Remove from wishlist" : "Save to wishlist"}
              aria-pressed={wished}
            >
              <Heart className={cn("size-5", wished ? "fill-rose-500 text-rose-500" : "")} />
            </button>
            <button
              onClick={async () => {
                try { await navigator.clipboard.writeText(`${project.name} — ${formatINR(project.price)} on ProjectKart (demo)`); toast("Project details copied", { tone: "info" }); }
                catch { toast("Copy not available here", { tone: "error" }); }
              }}
              className="flex size-10 items-center justify-center rounded-full bg-white shadow cursor-pointer"
              aria-label="Copy project details"
            >
              <Share2 className="size-5" />
            </button>
          </div>
        </div>

        <div>
          <div className="flex flex-wrap items-center gap-2">
            <StatusBadge status={project.stockStatus} />
            <span className="text-xs text-muted-foreground">ID {project.id.toUpperCase()}</span>
          </div>
          <h1 className="mt-2 text-2xl font-extrabold leading-tight tracking-tight md:text-3xl">{project.name}</h1>
          <div className="mt-2 flex items-center gap-3 text-sm">
            <Rating value={project.rating} count={project.reviewCount} className="text-sm" />
            <span className="text-muted-foreground">·</span>
            <span className="text-muted-foreground">{project.sold}+ sold</span>
          </div>
          <div className="mt-4 flex items-end gap-3">
            <span className="text-3xl font-extrabold">{formatINR(project.price)}</span>
            {project.mrp && <span className="pb-1 text-muted-foreground line-through">{formatINR(project.mrp)}</span>}
            {off > 0 && <span className="mb-1 rounded-full bg-blue-100 px-2 py-0.5 text-xs font-bold text-blue-800">{off}% off</span>}
          </div>
          <p className="text-xs text-muted-foreground">Inclusive of all taxes (demo pricing)</p>

          <p className="mt-4 text-[15px] leading-relaxed text-foreground/85">{project.description}</p>

          <div className="mt-5 grid grid-cols-2 gap-2 sm:grid-cols-3">
            {specs.map((sp) => (
              <div key={sp.label} className="rounded-2xl bg-muted/70 p-3">
                <sp.icon className="mb-1.5 size-4 text-primary" />
                <p className="text-[11px] text-muted-foreground">{sp.label}</p>
                <p className="text-[13px] font-bold leading-tight">{sp.value}</p>
              </div>
            ))}
          </div>

          <div className="mt-5">
            <p className="mb-2 text-sm font-bold">What's included</p>
            <ul className="grid gap-1.5">
              {project.highlights.map((h) => (
                <li key={h} className="flex items-center gap-2 text-sm"><Check className="size-4 text-emerald-600" /> {h}</li>
              ))}
            </ul>
          </div>

          <div className="mt-6 hidden items-center gap-3 md:flex">
            <QtyStepper value={qty} onChange={(v) => setQty(Math.max(1, v))} />
            <Button size="lg" variant="outline" className="flex-1" onClick={add} disabled={disabled}><ShoppingCart /> Add to cart</Button>
            <Button size="lg" className="flex-1" onClick={buyNow} disabled={disabled}>Buy now</Button>
          </div>
          {project.projectType === "Customizable" && (
            <Link
              to="/custom-requests/new"
              state={{ title: `${project.name} (customised)`, categoryId: project.categoryId, schoolClass: `Class ${project.classMin}`, budget: project.price }}
              className="mt-3 flex items-center gap-3 rounded-2xl border border-violet-200 bg-violet-50 p-3 text-sm hover:bg-violet-100"
            >
              <Wand2 className="size-5 shrink-0 text-primary" />
              <span className="flex-1"><b>Need changes?</b> Request a customised version and get quotes from creators.</span>
            </Link>
          )}

          <div className="mt-5 grid gap-2 rounded-2xl border p-4">
            {courier && <p className="flex items-start gap-2 text-sm"><Truck className="mt-0.5 size-4 shrink-0 text-blue-600" /><span><b>Courier</b> · ready in {project.prepTimeDays} days + 2–4 days transit. {s.settings.freeCourierAbove > project.price ? `${formatINR(s.settings.courierFee)} fee below ${formatINR(s.settings.freeCourierAbove)}.` : "Free delivery."}</span></p>}
            {pickup && <p className="flex items-start gap-2 text-sm"><Store className="mt-0.5 size-4 shrink-0 text-violet-600" /><span><b>Pickup</b> from {creator.area}, {creator.city}. Address and timings shared after ordering.</span></p>}
            <p className="flex items-start gap-2 text-sm"><PackageCheck className="mt-0.5 size-4 shrink-0 text-emerald-600" /><span>Bubble-wrapped and quality-checked before handover.</span></p>
          </div>

          <Link to={`/creators/${creator.id}`} className="mt-5 flex items-center gap-3 rounded-2xl border bg-white p-4 hover:shadow-[var(--shadow-soft)]">
            <Avatar name={creator.name} className="size-12" />
            <span className="min-w-0 flex-1">
              <span className="flex items-center gap-1 text-sm font-bold">{creator.studio} {creator.verified && <BadgeCheck className="size-4 text-blue-600" />}</span>
              <span className="flex items-center gap-1 text-xs text-muted-foreground"><MapPin className="size-3" /> {creator.area}, {creator.city} · by {creator.name}</span>
              <Rating value={creator.rating} count={creator.reviews} className="mt-0.5" />
            </span>
            <span className="text-xs font-bold text-primary">Visit store</span>
          </Link>
        </div>
      </div>

      {similar.length > 0 && (
        <section className="mt-10">
          <SectionTitle title={`More ${cat?.name} projects`} to={`/catalogue?cat=${project.categoryId}`} />
          <div className="grid grid-cols-2 gap-3 md:grid-cols-4 md:gap-4">
            {similar.map((p) => <ProjectCard key={p.id} project={p} />)}
          </div>
        </section>
      )}

      {/* Mobile sticky buy bar */}
      <div className="fixed inset-x-0 bottom-16 z-30 flex items-center gap-2 border-t bg-white/95 px-4 py-2.5 backdrop-blur md:hidden">
        <QtyStepper value={qty} onChange={(v) => setQty(Math.max(1, v))} />
        <Button variant="outline" className="flex-1 px-2" onClick={add} disabled={disabled}>Add to cart</Button>
        <Button className="flex-1 px-2" onClick={buyNow} disabled={disabled}>Buy now</Button>
      </div>
    </div>
  );
}
