import { iconByName, pastel } from "@/lib/palette";
import { useStore } from "@/store/AppStore";
import { cn } from "@/lib/utils";

/**
 * Renders a project's image. Uploaded images (data: URLs) render as photos;
 * seed projects use an illustrated "product shot" built from the category palette and an icon.
 */
export function ProjectImage({ image, categoryId, className, size = "md", label }: { image: string; categoryId?: string; className?: string; size?: "sm" | "md" | "lg"; label?: string }) {
  const { categories } = useStore();
  const cat = categories.find((c) => c.id === categoryId);
  const p = pastel(cat?.color ?? "violet");

  if (image.startsWith("data:") || image.startsWith("http") || image.startsWith("blob:")) {
    return <img src={image} alt={label ?? ""} className={cn("h-full w-full object-cover", className)} loading="lazy" />;
  }
  const Icon = iconByName(image.replace("icon:", ""));
  const seed = [...image].reduce((a, c) => a + c.charCodeAt(0), 0);
  const iconSize = size === "sm" ? "size-6" : size === "lg" ? "size-20 md:size-24" : "size-12";
  const plinth = size === "sm" ? "size-11" : size === "lg" ? "size-36 md:size-44" : "size-20";

  return (
    <div
      role="img"
      aria-label={label ?? "Project illustration"}
      className={cn("relative flex h-full w-full items-center justify-center overflow-hidden", className)}
      style={{ background: `linear-gradient(${135 + (seed % 60)}deg, ${p.from}, ${p.to})` }}
    >
      {size !== "sm" && (
        <>
          <span className="absolute rounded-full bg-white/40" style={{ width: "62%", aspectRatio: "1", left: `${-12 + (seed % 14)}%`, top: `${-20 + (seed % 10)}%` }} />
          <span className="absolute rounded-full bg-white/30" style={{ width: "38%", aspectRatio: "1", right: `${-8 + (seed % 9)}%`, bottom: `${-10 + (seed % 7)}%` }} />
          <span className="absolute size-2 rounded-full" style={{ background: p.dot, right: "18%", top: "20%", opacity: 0.6 }} />
          <span className="absolute size-1.5 rounded-full" style={{ background: p.dot, left: "20%", bottom: "24%", opacity: 0.5 }} />
        </>
      )}
      <span className={cn("relative flex items-center justify-center rounded-[28%] bg-white/85 shadow-[0_10px_30px_-8px_rgba(76,29,149,.35)] backdrop-blur", plinth)}>
        <Icon className={cn(iconSize, p.ink)} strokeWidth={1.6} />
      </span>
    </div>
  );
}
