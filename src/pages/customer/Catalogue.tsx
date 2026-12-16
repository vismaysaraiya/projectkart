import * as React from "react";
import { Link, useSearchParams } from "react-router-dom";
import { SearchX, SlidersHorizontal, X } from "lucide-react";
import type { Project } from "@/data/types";
import { useStore } from "@/store/AppStore";
import { visibleProjects } from "@/store/selectors";
import type { AppState } from "@/store/AppStore";
import { ProjectCard } from "@/components/shared/ProjectCard";
import { EmptyState, PageHeader } from "@/components/shared/bits";
import { Button } from "@/components/ui/button";
import { NativeSelect } from "@/components/ui/input";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { cn, formatINR } from "@/lib/utils";

const CITIES = ["Ahmedabad", "Gandhinagar", "Surat", "Vadodara", "Mumbai", "Pune", "Bengaluru"];
const PRICE_BANDS = [
  { id: "0-499", label: "Under ₹500", min: 0, max: 499 },
  { id: "500-999", label: "₹500 – ₹999", min: 500, max: 999 },
  { id: "1000-1499", label: "₹1,000 – ₹1,499", min: 1000, max: 1499 },
  { id: "1500-2500", label: "₹1,500 – ₹2,500", min: 1500, max: 2500 },
];
const SORTS = [
  { id: "relevance", label: "Relevance" },
  { id: "popular", label: "Most popular" },
  { id: "rating", label: "Top rated" },
  { id: "price-asc", label: "Price: low to high" },
  { id: "price-desc", label: "Price: high to low" },
  { id: "new", label: "Newest first" },
];

/** Token search across name, subject, category, creator and class (understands "class 7"). */
export function searchProjects(s: AppState, list: Project[], q: string) {
  const query = q.trim().toLowerCase();
  if (!query) return list;
  const classMatch = query.match(/class\s*(\d{1,2})/);
  const cls = classMatch ? Number(classMatch[1]) : null;
  const tokens = query.replace(/class\s*\d{1,2}/, " ").split(/\s+/).filter((t) => t.length > 1);
  return list.filter((p) => {
    if (cls !== null && (cls < p.classMin || cls > p.classMax)) return false;
    const creator = s.creators.find((c) => c.id === p.creatorId);
    const cat = s.categories.find((c) => c.id === p.categoryId);
    const hay = [p.name, p.description, p.subject, cat?.name, creator?.studio, creator?.city, p.projectType, ...p.highlights].join(" ").toLowerCase();
    return tokens.every((t) => hay.includes(t));
  });
}

function Chip({ active, onClick, children }: { active?: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={cn(
        "whitespace-nowrap rounded-full border px-3 py-1.5 text-[13px] font-semibold transition cursor-pointer",
        active ? "border-violet-600 bg-violet-600 text-white" : "bg-white hover:border-violet-300",
      )}
    >
      {children}
    </button>
  );
}

function FilterGroup({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <fieldset className="grid gap-2 border-b pb-4 last:border-0">
      <legend className="mb-2 text-[13px] font-bold">{title}</legend>
      <div className="flex flex-wrap gap-1.5">{children}</div>
    </fieldset>
  );
}

export default function Catalogue() {
  const s = useStore();
  const [params, setParams] = useSearchParams();
  const [sheet, setSheet] = React.useState(false);

  const q = params.get("q") ?? "";
  const cats = params.get("cat")?.split(",").filter(Boolean) ?? [];
  const cmin = Number(params.get("cmin") ?? 0) || 0;
  const cmax = Number(params.get("cmax") ?? 0) || 0;
  const price = params.get("price") ?? "";
  const type = params.get("type") ?? "";
  const diff = params.get("diff") ?? "";
  const delivery = params.get("delivery") ?? "";
  const city = params.get("city") ?? "";
  const rating = params.get("rating") ?? "";
  const stock = params.get("stock") === "1";
  const sort = params.get("sort") ?? "relevance";

  const set = (key: string, value: string | null) => {
    const next = new URLSearchParams(params);
    if (value === null || value === "") next.delete(key);
    else next.set(key, value);
    setParams(next, { replace: true });
  };
  const toggleCat = (id: string) => set("cat", (cats.includes(id) ? cats.filter((c) => c !== id) : [...cats, id]).join(","));

  const results = React.useMemo(() => {
    let list = searchProjects(s, visibleProjects(s), q);
    if (cats.length) list = list.filter((p) => cats.includes(p.categoryId));
    if (cmin || cmax) list = list.filter((p) => p.classMin <= (cmax || 12) && p.classMax >= (cmin || 1));
    const band = PRICE_BANDS.find((b) => b.id === price);
    if (band) list = list.filter((p) => p.price >= band.min && p.price <= band.max);
    if (type) list = list.filter((p) => p.projectType === type);
    if (diff) list = list.filter((p) => p.difficulty === diff);
    if (delivery === "Courier") list = list.filter((p) => p.deliveryMethod !== "Pickup");
    if (delivery === "Pickup") list = list.filter((p) => p.deliveryMethod !== "Courier");
    if (city) list = list.filter((p) => s.creators.find((c) => c.id === p.creatorId)?.city === city);
    if (rating) list = list.filter((p) => p.rating >= Number(rating));
    if (stock) list = list.filter((p) => p.stockStatus !== "Out of Stock");
    const sorted = [...list];
    if (sort === "popular") sorted.sort((a, b) => b.sold - a.sold);
    if (sort === "rating") sorted.sort((a, b) => b.rating - a.rating || b.reviewCount - a.reviewCount);
    if (sort === "price-asc") sorted.sort((a, b) => a.price - b.price);
    if (sort === "price-desc") sorted.sort((a, b) => b.price - a.price);
    if (sort === "new") sorted.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    return sorted;
  }, [s, q, cats.join(","), cmin, cmax, price, type, diff, delivery, city, rating, stock, sort]); // eslint-disable-line react-hooks/exhaustive-deps

  const activeChips: { label: string; clear: () => void }[] = [
    ...(q ? [{ label: `“${q}”`, clear: () => set("q", null) }] : []),
    ...cats.map((id) => ({ label: s.categories.find((c) => c.id === id)?.name ?? id, clear: () => toggleCat(id) })),
    ...(cmin || cmax ? [{ label: `Class ${cmin || 1}–${cmax || 12}`, clear: () => { const n = new URLSearchParams(params); n.delete("cmin"); n.delete("cmax"); setParams(n, { replace: true }); } }] : []),
    ...(price ? [{ label: PRICE_BANDS.find((b) => b.id === price)?.label ?? price, clear: () => set("price", null) }] : []),
    ...(type ? [{ label: type, clear: () => set("type", null) }] : []),
    ...(diff ? [{ label: diff, clear: () => set("diff", null) }] : []),
    ...(delivery ? [{ label: delivery, clear: () => set("delivery", null) }] : []),
    ...(city ? [{ label: city, clear: () => set("city", null) }] : []),
    ...(rating ? [{ label: `${rating}★ & up`, clear: () => set("rating", null) }] : []),
    ...(stock ? [{ label: "Available now", clear: () => set("stock", null) }] : []),
  ];
  const clearAll = () => setParams(sort !== "relevance" ? { sort } : {}, { replace: true });

  const filters = (
    <div className="grid gap-4">
      <FilterGroup title="Category">
        {s.categories.filter((c) => c.active).map((c) => <Chip key={c.id} active={cats.includes(c.id)} onClick={() => toggleCat(c.id)}>{c.name}</Chip>)}
      </FilterGroup>
      <FilterGroup title="School class">
        {[[1, 3], [4, 5], [6, 8], [9, 10], [11, 12]].map(([a, b]) => (
          <Chip key={a} active={cmin === a && cmax === b} onClick={() => { const n = new URLSearchParams(params); if (cmin === a && cmax === b) { n.delete("cmin"); n.delete("cmax"); } else { n.set("cmin", String(a)); n.set("cmax", String(b)); } setParams(n, { replace: true }); }}>
            Class {a}–{b}
          </Chip>
        ))}
      </FilterGroup>
      <FilterGroup title="Price">
        {PRICE_BANDS.map((b) => <Chip key={b.id} active={price === b.id} onClick={() => set("price", price === b.id ? null : b.id)}>{b.label}</Chip>)}
      </FilterGroup>
      <FilterGroup title="Project type">
        {["Ready-made", "Customizable"].map((t) => <Chip key={t} active={type === t} onClick={() => set("type", type === t ? null : t)}>{t}</Chip>)}
      </FilterGroup>
      <FilterGroup title="Difficulty">
        {["Easy", "Medium", "Advanced"].map((t) => <Chip key={t} active={diff === t} onClick={() => set("diff", diff === t ? null : t)}>{t}</Chip>)}
      </FilterGroup>
      <FilterGroup title="Delivery">
        {["Courier", "Pickup"].map((t) => <Chip key={t} active={delivery === t} onClick={() => set("delivery", delivery === t ? null : t)}>{t}</Chip>)}
      </FilterGroup>
      <FilterGroup title="Creator city">
        {CITIES.map((t) => <Chip key={t} active={city === t} onClick={() => set("city", city === t ? null : t)}>{t}</Chip>)}
      </FilterGroup>
      <FilterGroup title="Rating & availability">
        <Chip active={rating === "4.5"} onClick={() => set("rating", rating === "4.5" ? null : "4.5")}>4.5★ & up</Chip>
        <Chip active={rating === "4"} onClick={() => set("rating", rating === "4" ? null : "4")}>4★ & up</Chip>
        <Chip active={stock} onClick={() => set("stock", stock ? null : "1")}>Available now</Chip>
      </FilterGroup>
    </div>
  );

  const prices = results.map((p) => p.price);
  return (
    <div>
      <PageHeader
        title={q ? `Results for “${q}”` : cats.length === 1 ? s.categories.find((c) => c.id === cats[0])?.name ?? "All projects" : "All projects"}
        subtitle={`${results.length} project${results.length === 1 ? "" : "s"}${prices.length ? ` · ${formatINR(Math.min(...prices))} – ${formatINR(Math.max(...prices))}` : ""}`}
      />
      <div className="sticky top-[var(--hdr,86px)] z-30 -mx-4 mb-4 flex items-center gap-2 border-b bg-white/95 px-4 py-2 backdrop-blur md:static md:mx-0 md:border-0 md:bg-transparent md:p-0">
        <Button variant="outline" size="sm" className="lg:hidden" onClick={() => setSheet(true)}>
          <SlidersHorizontal /> Filters {activeChips.length > 0 && <span className="rounded-full bg-violet-600 px-1.5 text-[10px] text-white">{activeChips.length}</span>}
        </Button>
        <div className="no-scrollbar flex flex-1 gap-1.5 overflow-x-auto">
          {activeChips.map((c) => (
            <button key={c.label} onClick={c.clear} className="inline-flex shrink-0 items-center gap-1 rounded-full bg-violet-50 px-2.5 py-1.5 text-xs font-semibold text-violet-800 hover:bg-violet-100 cursor-pointer">
              {c.label} <X className="size-3" />
            </button>
          ))}
          {activeChips.length > 1 && <button onClick={clearAll} className="shrink-0 px-2 text-xs font-semibold text-muted-foreground underline cursor-pointer">Clear all</button>}
        </div>
        <NativeSelect value={sort} onChange={(e) => set("sort", e.target.value === "relevance" ? null : e.target.value)} className="h-9 w-auto shrink-0 rounded-full text-[13px] md:text-[13px]" aria-label="Sort by">
          {SORTS.map((o) => <option key={o.id} value={o.id}>{o.label}</option>)}
        </NativeSelect>
      </div>

      <div className="flex gap-6">
        <aside className="sticky top-28 hidden h-fit max-h-[calc(100dvh-8rem)] w-64 shrink-0 overflow-y-auto rounded-2xl border bg-white p-4 lg:block">
          <div className="mb-3 flex items-center justify-between">
            <p className="font-bold">Filters</p>
            {activeChips.length > 0 && <button onClick={clearAll} className="text-xs font-semibold text-primary cursor-pointer">Reset</button>}
          </div>
          {filters}
        </aside>
        <div className="min-w-0 flex-1">
          {results.length ? (
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:gap-4 xl:grid-cols-4">
              {results.map((p) => <ProjectCard key={p.id} project={p} />)}
            </div>
          ) : (
            <EmptyState
              icon={SearchX}
              title="No projects match"
              text="Try removing a filter, or ask creators to build exactly what you need."
              action={<div className="flex gap-2"><Button variant="outline" onClick={clearAll}>Clear filters</Button><Button asChild><Link to="/custom-requests/new">Request custom</Link></Button></div>}
            />
          )}
        </div>
      </div>

      <Dialog open={sheet} onOpenChange={setSheet}>
        <DialogContent className="sm:max-w-xl">
          <DialogHeader><DialogTitle>Filters</DialogTitle></DialogHeader>
          {filters}
          <div className="sticky bottom-0 -mx-5 mt-4 flex gap-2 border-t bg-white px-5 pt-3">
            <Button variant="outline" className="flex-1" onClick={clearAll}>Clear</Button>
            <Button className="flex-[2]" onClick={() => setSheet(false)}>Show {results.length} projects</Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
