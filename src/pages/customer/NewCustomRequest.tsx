import * as React from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { Send, Store, Truck } from "lucide-react";
import type { City } from "@/data/types";
import { useActions, useStore } from "@/store/AppStore";
import { PageHeader } from "@/components/shared/bits";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input, NativeSelect, Textarea } from "@/components/ui/input";
import { Field } from "@/components/ui/label";
import { useToast } from "@/components/ui/toast";
import { cn } from "@/lib/utils";

const CITIES: City[] = ["Ahmedabad", "Gandhinagar", "Surat", "Vadodara", "Mumbai", "Pune", "Bengaluru"];
const isoDate = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

export default function NewCustomRequest() {
  const s = useStore();
  const a = useActions();
  const nav = useNavigate();
  const toast = useToast();
  const prefill = (useLocation().state ?? {}) as { title?: string; categoryId?: string; schoolClass?: string; budget?: number };
  const me = s.customers.find((c) => c.id === s.currentCustomerId)!;
  const minDate = new Date();
  minDate.setDate(minDate.getDate() + 3);
  const defDate = new Date();
  defDate.setDate(defDate.getDate() + 14);

  const [f, setF] = React.useState({
    title: prefill.title ?? "",
    categoryId: prefill.categoryId ?? "science",
    schoolClass: prefill.schoolClass ?? me.children[0]?.schoolClass ?? "Class 5",
    description: "",
    budgetMin: prefill.budget ? Math.round(prefill.budget * 0.9) : 800,
    budgetMax: prefill.budget ? Math.round(prefill.budget * 1.3) : 1500,
    neededBy: isoDate(defDate),
    deliveryPreference: "Courier" as "Courier" | "Pickup",
    city: me.city,
  });
  const [submitting, setSubmitting] = React.useState(false);
  const set = <K extends keyof typeof f>(k: K, v: (typeof f)[K]) => setF((x) => ({ ...x, [k]: v }));

  const errors = {
    title: f.title.trim().length < 5 ? "Add a short title (at least 5 characters)" : "",
    description: f.description.trim().length < 20 ? "Describe the project in at least 20 characters" : "",
    budget: f.budgetMin < 199 || f.budgetMax < f.budgetMin ? "Max budget must be at least the min budget (min ₹199)" : "",
  };
  const [touched, setTouched] = React.useState(false);
  const valid = !errors.title && !errors.description && !errors.budget;

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    setTouched(true);
    if (!valid) return;
    setSubmitting(true);
    const id = a.createRequest({ ...f, neededBy: new Date(f.neededBy).toISOString(), title: f.title.trim(), description: f.description.trim() });
    setTimeout(() => {
      toast("Request posted", { description: "Creators have started sending quotations (simulated)." });
      nav(`/custom-requests/${id}`, { replace: true });
    }, 700);
  };

  const samples = ["Solar System Working Model – Class 5", "Volcano model with real eruption – Class 4", "Smart irrigation model with moisture sensor – Class 9"];

  return (
    <div className="mx-auto max-w-2xl">
      <PageHeader title="Request a custom project" subtitle="Creators near you will send quotations. You choose the best one." back />
      <form onSubmit={submit} noValidate>
        <Card className="grid gap-4 p-4 md:p-6">
          <Field label="Project title">
            <Input value={f.title} onChange={(e) => set("title", e.target.value)} placeholder="e.g. Hydraulic Bridge – Class 8" aria-invalid={touched && !!errors.title} />
            {touched && errors.title && <span className="text-xs text-destructive">{errors.title}</span>}
            <div className="no-scrollbar flex gap-1.5 overflow-x-auto">
              {samples.map((x) => (
                <button type="button" key={x} onClick={() => set("title", x)} className="shrink-0 rounded-full border bg-muted/50 px-2.5 py-1 text-xs hover:bg-violet-50 cursor-pointer">{x}</button>
              ))}
            </div>
          </Field>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Category">
              <NativeSelect value={f.categoryId} onChange={(e) => set("categoryId", e.target.value)}>
                {s.categories.filter((c) => c.active).map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
              </NativeSelect>
            </Field>
            <Field label="School class">
              <NativeSelect value={f.schoolClass} onChange={(e) => set("schoolClass", e.target.value)}>
                {Array.from({ length: 12 }, (_, i) => `Class ${i + 1}`).map((c) => <option key={c}>{c}</option>)}
              </NativeSelect>
            </Field>
          </div>
          <Field label="Describe the project" hint="Size, working parts, materials, teacher's instructions…">
            <Textarea value={f.description} onChange={(e) => set("description", e.target.value)} rows={4} placeholder="e.g. Working model on a 2 x 2 ft board with motorised planets and name labels." aria-invalid={touched && !!errors.description} />
            {touched && errors.description && <span className="text-xs text-destructive">{errors.description}</span>}
          </Field>
          <div className="grid grid-cols-2 gap-4">
            <Field label="Budget from (₹)">
              <Input type="number" inputMode="numeric" min={199} value={f.budgetMin} onChange={(e) => set("budgetMin", Number(e.target.value))} />
            </Field>
            <Field label="Budget up to (₹)">
              <Input type="number" inputMode="numeric" min={199} value={f.budgetMax} onChange={(e) => set("budgetMax", Number(e.target.value))} />
            </Field>
            {touched && errors.budget && <span className="col-span-2 -mt-2 text-xs text-destructive">{errors.budget}</span>}
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Needed by">
              <Input type="date" min={isoDate(minDate)} value={f.neededBy} onChange={(e) => set("neededBy", e.target.value)} />
            </Field>
            <Field label="Your city">
              <NativeSelect value={f.city} onChange={(e) => set("city", e.target.value as City)}>
                {CITIES.map((c) => <option key={c}>{c}</option>)}
              </NativeSelect>
            </Field>
          </div>
          <Field label="Delivery preference">
            <div className="grid grid-cols-2 gap-2">
              {(["Courier", "Pickup"] as const).map((m) => {
                const Icon = m === "Courier" ? Truck : Store;
                return (
                  <button
                    type="button"
                    key={m}
                    onClick={() => set("deliveryPreference", m)}
                    aria-pressed={f.deliveryPreference === m}
                    className={cn("flex items-center gap-2 rounded-xl border p-3 text-sm font-semibold cursor-pointer", f.deliveryPreference === m ? "border-violet-600 bg-violet-50 text-violet-800 ring-2 ring-violet-200" : "bg-white")}
                  >
                    <Icon className="size-4" /> {m === "Courier" ? "Courier" : "Pickup"}
                  </button>
                );
              })}
            </div>
          </Field>
          <Button type="submit" size="lg" variant="gradient" disabled={submitting}>
            <Send /> {submitting ? "Posting…" : "Post request & get quotes"}
          </Button>
          <p className="text-center text-xs text-muted-foreground">In this demo, 3 creators reply instantly with sample quotations.</p>
        </Card>
      </form>
    </div>
  );
}
