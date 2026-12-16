import * as React from "react";
import { useNavigate, useParams } from "react-router-dom";
import { ImagePlus, Plus, Save, Trash2, X } from "lucide-react";
import type { DeliveryMethod, Difficulty, Project, ProjectType, StockStatus } from "@/data/types";
import { useActions, useStore } from "@/store/AppStore";
import { EmptyState, PageHeader, StatusBadge } from "@/components/shared/bits";
import { ProjectImage } from "@/components/shared/ProjectImage";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input, NativeSelect, Textarea } from "@/components/ui/input";
import { Field } from "@/components/ui/label";
import { useToast } from "@/components/ui/toast";
import { ICONS } from "@/lib/palette";
import { cn } from "@/lib/utils";

/** Downscale an uploaded photo so it fits comfortably in localStorage. */
function resizeImage(file: File, max = 640): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("Could not read file"));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error("Not a supported image"));
      img.onload = () => {
        const scale = Math.min(1, max / Math.max(img.width, img.height));
        const canvas = document.createElement("canvas");
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        canvas.getContext("2d")!.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL("image/jpeg", 0.8));
      };
      img.src = reader.result as string;
    };
    reader.readAsDataURL(file);
  });
}

const blank = (creatorId: string): Project => ({
  id: `pk-${Date.now().toString().slice(-6)}`,
  name: "",
  description: "",
  categoryId: "science",
  subject: "",
  schoolClass: "Class 6–8",
  classMin: 6,
  classMax: 8,
  price: 699,
  creatorId,
  rating: 0,
  reviewCount: 0,
  projectType: "Ready-made",
  difficulty: "Easy",
  prepTimeDays: 2,
  deliveryMethod: "Courier & Pickup",
  image: "icon:Lightbulb",
  stockStatus: "In Stock",
  approvalStatus: "Pending",
  highlights: ["Explanation chart"],
  createdAt: new Date().toISOString(),
  sold: 0,
});

export default function ProjectForm() {
  const { id } = useParams();
  const s = useStore();
  const a = useActions();
  const nav = useNavigate();
  const toast = useToast();
  const existing = id ? s.projects.find((p) => p.id === id && p.creatorId === s.currentCreatorId) : undefined;
  const [p, setP] = React.useState<Project>(() => existing ?? blank(s.currentCreatorId));
  const [newHighlight, setNewHighlight] = React.useState("");
  const [touched, setTouched] = React.useState(false);
  const fileRef = React.useRef<HTMLInputElement>(null);

  if (id && !existing) return <EmptyState icon={X} title="Listing not found" />;

  const set = <K extends keyof Project>(k: K, v: Project[K]) => setP((x) => ({ ...x, [k]: v }));
  const errors = {
    name: p.name.trim().length < 4 ? "Name must be at least 4 characters" : "",
    description: p.description.trim().length < 20 ? "Description must be at least 20 characters" : "",
    price: p.price < 199 || p.price > 2500 ? "Price must be between ₹199 and ₹2,500" : "",
    cls: p.classMin > p.classMax ? "From class must be ≤ to class" : "",
  };
  const valid = Object.values(errors).every((e) => !e);

  const onFile = async (f?: File) => {
    if (!f) return;
    if (f.size > 8 * 1024 * 1024) return toast("Image too large (max 8 MB)", { tone: "error" });
    try {
      set("image", await resizeImage(f));
      toast("Photo added", { tone: "info" });
    } catch (e) {
      toast((e as Error).message, { tone: "error" });
    }
  };

  const save = (e: React.FormEvent) => {
    e.preventDefault();
    setTouched(true);
    if (!valid) {
      toast("Please fix the highlighted fields", { tone: "error" });
      return;
    }
    const cat = s.categories.find((c) => c.id === p.categoryId);
    const schoolClass = p.classMin === p.classMax ? `Class ${p.classMin}` : `Class ${p.classMin}–${p.classMax}`;
    a.saveProject({ ...p, name: p.name.trim(), description: p.description.trim(), subject: p.subject.trim() || cat?.name || "", schoolClass, approvalStatus: existing ? existing.approvalStatus === "Rejected" ? "Pending" : existing.approvalStatus : "Pending" });
    toast(existing ? "Listing updated" : "Submitted for approval", { description: existing ? undefined : "An admin will review it before it goes live." });
    nav("/creator/listings");
  };

  const err = (k: keyof typeof errors) => touched && errors[k] ? <span className="text-xs text-destructive">{errors[k]}</span> : null;

  return (
    <div className="mx-auto max-w-4xl">
      <PageHeader
        title={existing ? "Edit project" : "Add a new project"}
        subtitle={existing ? <span className="inline-flex items-center gap-2">Status <StatusBadge status={existing.approvalStatus} /></span> : "New listings go live after admin approval."}
        back="/creator/listings"
      />
      <form onSubmit={save} noValidate className="grid gap-5 lg:grid-cols-[1fr_300px]">
        <div className="grid gap-5">
          <Card className="grid gap-4 p-4 md:p-5">
            <Field label="Project name">
              <Input value={p.name} onChange={(e) => set("name", e.target.value)} placeholder="e.g. Hydraulic Bridge Working Model" />
              {err("name")}
            </Field>
            <Field label="Description">
              <Textarea value={p.description} onChange={(e) => set("description", e.target.value)} rows={4} placeholder="What it shows, how it works, materials, size…" />
              {err("description")}
            </Field>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Category">
                <NativeSelect value={p.categoryId} onChange={(e) => set("categoryId", e.target.value)}>
                  {s.categories.filter((c) => c.active).map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                </NativeSelect>
              </Field>
              <Field label="Subject"><Input value={p.subject} onChange={(e) => set("subject", e.target.value)} placeholder="e.g. Physics" /></Field>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <Field label="From class">
                <NativeSelect value={p.classMin} onChange={(e) => set("classMin", Number(e.target.value))}>{Array.from({ length: 12 }, (_, i) => <option key={i} value={i + 1}>Class {i + 1}</option>)}</NativeSelect>
              </Field>
              <Field label="To class">
                <NativeSelect value={p.classMax} onChange={(e) => set("classMax", Number(e.target.value))}>{Array.from({ length: 12 }, (_, i) => <option key={i} value={i + 1}>Class {i + 1}</option>)}</NativeSelect>
              </Field>
              {err("cls")}
            </div>
          </Card>

          <Card className="grid gap-4 p-4 md:p-5">
            <div className="grid grid-cols-2 gap-4">
              <Field label="Price (₹)">
                <Input type="number" inputMode="numeric" min={199} max={2500} value={p.price} onChange={(e) => set("price", Number(e.target.value))} />
                {err("price")}
              </Field>
              <Field label="MRP (₹, optional)"><Input type="number" inputMode="numeric" value={p.mrp ?? ""} onChange={(e) => set("mrp", e.target.value ? Number(e.target.value) : undefined)} /></Field>
              <Field label="Project type">
                <NativeSelect value={p.projectType} onChange={(e) => set("projectType", e.target.value as ProjectType)}><option>Ready-made</option><option>Customizable</option></NativeSelect>
              </Field>
              <Field label="Difficulty">
                <NativeSelect value={p.difficulty} onChange={(e) => set("difficulty", e.target.value as Difficulty)}><option>Easy</option><option>Medium</option><option>Advanced</option></NativeSelect>
              </Field>
              <Field label="Preparation time (days)">
                <Input type="number" inputMode="numeric" min={1} max={30} value={p.prepTimeDays} onChange={(e) => set("prepTimeDays", Math.max(1, Number(e.target.value)))} />
              </Field>
              <Field label="Stock status">
                <NativeSelect value={p.stockStatus} onChange={(e) => set("stockStatus", e.target.value as StockStatus)}><option>In Stock</option><option>Low Stock</option><option>Made to Order</option><option>Out of Stock</option></NativeSelect>
              </Field>
            </div>
            <Field label="Delivery method">
              <div className="grid grid-cols-3 gap-2">
                {(["Courier", "Pickup", "Courier & Pickup"] as DeliveryMethod[]).map((m) => (
                  <button type="button" key={m} onClick={() => set("deliveryMethod", m)} aria-pressed={p.deliveryMethod === m} className={cn("rounded-xl border px-2 py-2.5 text-xs font-semibold cursor-pointer", p.deliveryMethod === m ? "border-violet-600 bg-violet-50 text-violet-800 ring-2 ring-violet-200" : "bg-white")}>{m === "Courier & Pickup" ? "Both" : m}</button>
                ))}
              </div>
            </Field>
            <Field label="What's included">
              <div className="flex flex-wrap gap-1.5">
                {p.highlights.map((h) => (
                  <span key={h} className="inline-flex items-center gap-1 rounded-full bg-muted px-2.5 py-1 text-xs font-medium">
                    {h}
                    <button type="button" onClick={() => set("highlights", p.highlights.filter((x) => x !== h))} aria-label={`Remove ${h}`} className="cursor-pointer"><X className="size-3" /></button>
                  </span>
                ))}
              </div>
              <div className="flex gap-2">
                <Input value={newHighlight} onChange={(e) => setNewHighlight(e.target.value)} placeholder="e.g. Battery included" onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); if (newHighlight.trim()) { set("highlights", [...p.highlights, newHighlight.trim()]); setNewHighlight(""); } } }} />
                <Button type="button" variant="secondary" onClick={() => { if (newHighlight.trim()) { set("highlights", [...p.highlights, newHighlight.trim()]); setNewHighlight(""); } }}><Plus /></Button>
              </div>
            </Field>
          </Card>
        </div>

        <div className="grid content-start gap-5">
          <Card className="p-4">
            <p className="mb-2 text-[13px] font-semibold">Image</p>
            <div className="aspect-square overflow-hidden rounded-2xl border">
              <ProjectImage image={p.image} categoryId={p.categoryId} size="lg" label="Preview" />
            </div>
            <input ref={fileRef} type="file" accept="image/png,image/jpeg,image/webp" className="hidden" onChange={(e) => onFile(e.target.files?.[0])} />
            <div className="mt-3 flex gap-2">
              <Button type="button" variant="outline" size="sm" className="flex-1" onClick={() => fileRef.current?.click()}><ImagePlus /> Upload photo</Button>
              {p.image.startsWith("data:") && <Button type="button" variant="ghost" size="sm" onClick={() => set("image", "icon:Lightbulb")} aria-label="Remove photo"><Trash2 /></Button>}
            </div>
            <p className="mb-2 mt-4 text-xs text-muted-foreground">Or pick an illustration</p>
            <div className="grid grid-cols-6 gap-1.5">
              {Object.entries(ICONS).slice(0, 36).map(([name, Icon]) => (
                <button type="button" key={name} onClick={() => set("image", `icon:${name}`)} aria-label={name} aria-pressed={p.image === `icon:${name}`} className={cn("flex aspect-square items-center justify-center rounded-lg border cursor-pointer", p.image === `icon:${name}` ? "border-violet-600 bg-violet-50 text-violet-700" : "hover:bg-muted")}>
                  <Icon className="size-4" />
                </button>
              ))}
            </div>
          </Card>
          <Button type="submit" size="lg" className="w-full"><Save /> {existing ? "Save changes" : "Submit for approval"}</Button>
        </div>
      </form>
    </div>
  );
}
