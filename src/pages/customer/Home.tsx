import { Link } from "react-router-dom";
import { ArrowRight, BadgeCheck, MapPin, MessageSquare, PackageCheck, Search, ShieldCheck, Sparkles, Store, Truck, Wand2 } from "lucide-react";
import { useStore } from "@/store/AppStore";
import { visibleProjects } from "@/store/selectors";
import { ProjectCard } from "@/components/shared/ProjectCard";
import { ProjectImage } from "@/components/shared/ProjectImage";
import { Rating, SectionTitle } from "@/components/shared/bits";
import { Button } from "@/components/ui/button";
import { Avatar } from "@/components/ui/misc";
import { iconByName, pastel } from "@/lib/palette";
import { formatINR } from "@/lib/utils";

const CLASS_BANDS = [
  { label: "Class 1–3", min: 1, max: 3 },
  { label: "Class 4–5", min: 4, max: 5 },
  { label: "Class 6–8", min: 6, max: 8 },
  { label: "Class 9–10", min: 9, max: 10 },
  { label: "Class 11–12", min: 11, max: 12 },
];

function HScroll({ children }: { children: React.ReactNode }) {
  return <div className="no-scrollbar -mx-4 flex snap-x snap-mandatory gap-3 overflow-x-auto px-4 pb-1 md:mx-0 md:grid md:grid-cols-4 md:gap-4 md:overflow-visible md:px-0 lg:grid-cols-5">{children}</div>;
}

export default function Home() {
  const s = useStore();
  const projects = visibleProjects(s);
  const bestsellers = [...projects].sort((a, b) => b.sold - a.sold).slice(0, 10);
  const newest = [...projects].sort((a, b) => b.createdAt.localeCompare(a.createdAt)).slice(0, 5);
  const cities = new Set(s.creators.map((c) => c.city)).size;
  const topCreators = [...s.creators].filter((c) => c.status === "Active").sort((a, b) => b.reviews * b.rating - a.reviews * a.rating).slice(0, 6);
  const hero = ["pk-102", "pk-111", "pk-191"].map((id) => s.projects.find((p) => p.id === id)).filter(Boolean);
  const openReq = s.requests.filter((r) => r.status === "Open").length;

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-9 md:gap-14">
      {/* Hero */}
      <section className="relative -mx-4 overflow-hidden bg-gradient-to-br from-violet-50 via-white to-blue-50 px-4 pb-8 pt-6 md:mx-0 md:rounded-[32px] md:px-10 md:py-12">
        <div className="grid items-center gap-8 md:grid-cols-[1.1fr_1fr]">
          <div className="animate-in">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1 text-xs font-bold text-violet-700 shadow-sm ring-1 ring-violet-100">
              <Sparkles className="size-3.5" /> Made by {s.creators.length} skilled creators
            </span>
            <h1 className="mt-4 text-balance text-[32px] font-extrabold leading-[1.05] tracking-tight md:text-5xl">
              School projects, <span className="bg-gradient-to-r from-violet-700 to-blue-600 bg-clip-text text-transparent">ready when your child is.</span>
            </h1>
            <p className="mt-3 max-w-md text-[15px] text-muted-foreground md:text-base">
              Buy ready-made working models or get a custom project built to your teacher's brief. Courier to your door or pick up from a creator near you.
            </p>
            <div className="mt-5 grid grid-cols-2 gap-2.5 sm:flex">
              <Button size="lg" className="px-3" asChild>
                <Link to="/catalogue"><Search /> Shop projects</Link>
              </Button>
              <Button size="lg" variant="outline" className="px-3" asChild>
                <Link to="/custom-requests/new"><Wand2 /> Request custom</Link>
              </Button>
            </div>
            <dl className="mt-6 flex gap-6 text-sm">
              <div><dt className="text-muted-foreground">Projects</dt><dd className="text-lg font-extrabold">{projects.length}+</dd></div>
              <div><dt className="text-muted-foreground">Cities</dt><dd className="text-lg font-extrabold">{cities}</dd></div>
              <div><dt className="text-muted-foreground">From</dt><dd className="text-lg font-extrabold">{formatINR(Math.min(...projects.map((p) => p.price)))}</dd></div>
            </dl>
          </div>
          <div className="relative mx-auto grid h-[270px] w-full max-w-md grid-cols-2 grid-rows-2 gap-3 md:h-[390px]">
            {hero.map((p, i) => p && (
              <Link
                key={p.id}
                to={`/project/${p.id}`}
                className={`group flex min-h-0 flex-col overflow-hidden rounded-3xl bg-white shadow-[var(--shadow-lift)] ring-1 ring-black/5 transition hover:-translate-y-1 ${i === 0 ? "row-span-2" : ""}`}
              >
                <div className="min-h-0 flex-1">
                  <ProjectImage image={p.image} categoryId={p.categoryId} size={i === 0 ? "lg" : "md"} label={p.name} />
                </div>
                <div className="shrink-0 p-2.5">
                  <p className="truncate text-xs font-bold">{p.name}</p>
                  <p className="text-xs font-extrabold text-primary">{formatINR(p.price)}</p>
                </div>
              </Link>
            ))}
            <div className="absolute -bottom-3 left-1/2 flex -translate-x-1/2 items-center gap-2 whitespace-nowrap rounded-full bg-white px-3 py-1.5 text-xs font-semibold shadow-lg ring-1 ring-black/5">
              <BadgeCheck className="size-4 text-emerald-600" /> Quality-checked before dispatch
            </div>
          </div>
        </div>
      </section>

      {/* Categories */}
      <section>
        <SectionTitle title="Shop by subject" to="/categories" />
        <div className="no-scrollbar -mx-4 flex gap-2.5 overflow-x-auto px-4 md:mx-0 md:grid md:grid-cols-5 md:gap-3 md:px-0">
          {s.categories.filter((c) => c.active).map((c) => {
            const Icon = iconByName(c.icon);
            const p = pastel(c.color);
            const count = projects.filter((x) => x.categoryId === c.id).length;
            return (
              <Link key={c.id} to={`/catalogue?cat=${c.id}`} className={`flex w-[104px] shrink-0 flex-col items-center gap-2 rounded-2xl ${p.soft} p-3 text-center transition hover:-translate-y-0.5 hover:shadow-[var(--shadow-soft)] md:w-auto md:flex-row md:p-4 md:text-left`}>
                <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-white shadow-sm">
                  <Icon className={`size-5 ${p.ink}`} />
                </span>
                <span className="min-w-0">
                  <span className="block text-[12.5px] font-bold leading-tight md:text-sm">{c.name}</span>
                  <span className="block text-[11px] text-muted-foreground">{count} projects</span>
                </span>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Bestsellers */}
      <section>
        <SectionTitle title="Bestsellers this term" to="/catalogue?sort=popular" />
        <HScroll>
          {bestsellers.map((p) => <ProjectCard key={p.id} project={p} className="w-[170px] shrink-0 snap-start md:w-auto" />)}
        </HScroll>
      </section>

      {/* Custom request banner */}
      <section className="relative overflow-hidden rounded-[28px] bg-gradient-to-br from-violet-700 via-violet-600 to-blue-600 p-6 text-white md:p-10">
        <div className="absolute -right-10 -top-10 size-48 rounded-full bg-white/10" />
        <div className="absolute -bottom-16 right-24 size-40 rounded-full bg-white/10" />
        <div className="relative grid gap-6 md:grid-cols-[1.4fr_1fr] md:items-center">
          <div>
            <p className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-bold"><MessageSquare className="size-3.5" /> Custom projects</p>
            <h2 className="mt-3 text-2xl font-extrabold leading-tight md:text-3xl">Teacher gave a specific topic? Get quotes from creators.</h2>
            <p className="mt-2 max-w-lg text-sm text-white/85 md:text-base">Describe the project, set your budget and deadline. Creators send quotations — compare price, timeline and reviews, then pick one.</p>
            <div className="mt-5 flex flex-wrap gap-2.5">
              <Button size="lg" className="bg-white text-violet-800 hover:bg-violet-50" asChild>
                <Link to="/custom-requests/new">Post a request <ArrowRight /></Link>
              </Button>
              <Button size="lg" variant="ghost" className="text-white hover:bg-white/10" asChild>
                <Link to="/custom-requests">View my requests</Link>
              </Button>
            </div>
          </div>
          <ol className="grid gap-2.5 text-sm">
            {[
              ["Describe", "Topic, class, size and deadline"],
              ["Compare quotes", `${openReq} requests are collecting quotes now`],
              ["Pay & track", "Courier or pickup from the creator"],
            ].map(([t, d], i) => (
              <li key={t} className="flex items-center gap-3 rounded-2xl bg-white/12 p-3 ring-1 ring-white/15">
                <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-white text-sm font-extrabold text-violet-700">{i + 1}</span>
                <span><span className="block font-bold">{t}</span><span className="block text-xs text-white/80">{d}</span></span>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Shop by class */}
      <section>
        <SectionTitle title="Shop by class" />
        <div className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 md:mx-0 md:px-0">
          {CLASS_BANDS.map((b) => {
            const n = projects.filter((p) => p.classMin <= b.max && p.classMax >= b.min).length;
            return (
              <Link key={b.label} to={`/catalogue?cmin=${b.min}&cmax=${b.max}`} className="shrink-0 rounded-2xl border bg-white px-4 py-3 transition hover:border-violet-300 hover:bg-violet-50">
                <span className="block text-sm font-bold">{b.label}</span>
                <span className="block text-xs text-muted-foreground">{n} projects</span>
              </Link>
            );
          })}
        </div>
      </section>

      {/* New arrivals */}
      <section>
        <SectionTitle title="New arrivals" to="/catalogue?sort=new" />
        <HScroll>
          {newest.map((p) => <ProjectCard key={p.id} project={p} className="w-[170px] shrink-0 snap-start md:w-auto" />)}
        </HScroll>
      </section>

      {/* Creators */}
      <section>
        <SectionTitle title="Top creators near you" />
        <div className="no-scrollbar -mx-4 flex gap-3 overflow-x-auto px-4 md:mx-0 md:grid md:grid-cols-3 md:px-0">
          {topCreators.map((c) => (
            <Link key={c.id} to={`/creators/${c.id}`} className="flex w-[260px] shrink-0 items-center gap-3 rounded-2xl border bg-white p-3.5 transition hover:shadow-[var(--shadow-lift)] md:w-auto">
              <Avatar name={c.name} className="size-12" />
              <div className="min-w-0 flex-1">
                <p className="flex items-center gap-1 truncate text-sm font-bold">
                  {c.studio} {c.verified && <BadgeCheck className="size-4 shrink-0 text-blue-600" aria-label="Verified" />}
                </p>
                <p className="flex items-center gap-1 text-xs text-muted-foreground"><MapPin className="size-3" /> {c.area}, {c.city}</p>
                <Rating value={c.rating} count={c.reviews} className="mt-0.5" />
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Delivery + trust */}
      <section className="grid gap-3 md:grid-cols-3">
        {[
          { icon: Truck, title: "Courier delivery", text: `Free above ${formatINR(s.settings.freeCourierAbove)}. Tracking number for every parcel.`, tone: "bg-blue-50 text-blue-700" },
          { icon: Store, title: "Pickup from creator", text: "Collect fragile or large models in person — address and timings shared after order.", tone: "bg-violet-50 text-violet-700" },
          { icon: ShieldCheck, title: "Safe demo payments", text: "UPI, card or COD — all simulated in this demo. No real card details are collected.", tone: "bg-emerald-50 text-emerald-700" },
        ].map((f) => (
          <div key={f.title} className="flex gap-3 rounded-2xl border bg-white p-4">
            <span className={`flex size-11 shrink-0 items-center justify-center rounded-xl ${f.tone}`}><f.icon className="size-5" /></span>
            <span><span className="block font-bold">{f.title}</span><span className="block text-sm text-muted-foreground">{f.text}</span></span>
          </div>
        ))}
      </section>

      <section className="flex flex-col items-center gap-3 rounded-[28px] border bg-gradient-to-br from-blue-50 to-violet-50 p-6 text-center md:p-10">
        <PackageCheck className="size-8 text-primary" />
        <h2 className="text-xl font-extrabold md:text-2xl">Good with your hands? Sell on ProjectKart.</h2>
        <p className="max-w-md text-sm text-muted-foreground">List projects, quote on custom requests and get paid out weekly. Try the creator dashboard with the demo role switcher.</p>
        <Button variant="gradient" asChild><Link to="/creator">Open creator dashboard <ArrowRight /></Link></Button>
      </section>
    </div>
  );
}
