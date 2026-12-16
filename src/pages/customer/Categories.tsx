import { Link } from "react-router-dom";
import { ChevronRight } from "lucide-react";
import { useStore } from "@/store/AppStore";
import { visibleProjects } from "@/store/selectors";
import { PageHeader } from "@/components/shared/bits";
import { iconByName, pastel } from "@/lib/palette";
import { formatINR } from "@/lib/utils";

export default function Categories() {
  const s = useStore();
  const projects = visibleProjects(s);
  return (
    <div>
      <PageHeader title="Project categories" subtitle="Pick a subject to see every ready-made and customizable project." />
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {s.categories.filter((c) => c.active).map((c) => {
          const Icon = iconByName(c.icon);
          const p = pastel(c.color);
          const list = projects.filter((x) => x.categoryId === c.id);
          const min = list.length ? Math.min(...list.map((x) => x.price)) : 0;
          return (
            <Link key={c.id} to={`/catalogue?cat=${c.id}`} className={`group flex items-center gap-4 rounded-3xl ${p.soft} p-4 transition hover:shadow-[var(--shadow-lift)]`}>
              <span className="flex size-16 shrink-0 items-center justify-center rounded-2xl bg-white shadow-sm">
                <Icon className={`size-7 ${p.ink}`} strokeWidth={1.8} />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block font-extrabold">{c.name}</span>
                <span className="block text-sm text-muted-foreground">{c.description}</span>
                <span className="mt-1 block text-xs font-semibold">{list.length} projects{min ? ` · from ${formatINR(min)}` : ""}</span>
              </span>
              <ChevronRight className="size-5 text-muted-foreground transition group-hover:translate-x-0.5" />
            </Link>
          );
        })}
      </div>
    </div>
  );
}
