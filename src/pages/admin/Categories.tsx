import * as React from "react";
import { Pencil, Plus } from "lucide-react";
import type { Category } from "@/data/types";
import { useActions, useStore } from "@/store/AppStore";
import { PageHeader } from "@/components/shared/bits";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Field } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useToast } from "@/components/ui/toast";
import { ICONS, iconByName, PASTEL_KEYS, PASTELS, pastel } from "@/lib/palette";
import { cn } from "@/lib/utils";

export default function AdminCategories() {
  const s = useStore();
  const a = useActions();
  const toast = useToast();
  const [edit, setEdit] = React.useState<Category | null>(null);
  const isNew = edit && !s.categories.some((c) => c.id === edit.id);

  return (
    <div>
      <PageHeader title="Categories" subtitle="Hidden categories disappear from the shop along with their projects." action={<Button size="sm" onClick={() => setEdit({ id: `cat-${Date.now().toString(36)}`, name: "", icon: "Sparkles", color: "violet", active: true, description: "" })}><Plus /> Add</Button>} />
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {s.categories.map((c) => {
          const Icon = iconByName(c.icon);
          const p = pastel(c.color);
          const n = s.projects.filter((x) => x.categoryId === c.id).length;
          return (
            <Card key={c.id} className={cn("flex items-center gap-3 p-3.5", !c.active && "opacity-60")}>
              <span className={`flex size-12 shrink-0 items-center justify-center rounded-xl ${p.tint}`}><Icon className={`size-6 ${p.ink}`} /></span>
              <div className="min-w-0 flex-1">
                <p className="truncate font-bold">{c.name}</p>
                <p className="text-xs text-muted-foreground">{n} projects · {c.active ? "Visible" : "Hidden"}</p>
              </div>
              <Switch checked={c.active} onCheckedChange={(v) => { a.saveCategory({ ...c, active: v }); toast(`${c.name} ${v ? "visible" : "hidden"}`, { tone: "info" }); }} aria-label={`Show ${c.name}`} />
              <Button size="icon-sm" variant="ghost" onClick={() => setEdit(c)} aria-label={`Edit ${c.name}`}><Pencil /></Button>
            </Card>
          );
        })}
      </div>

      <Dialog open={!!edit} onOpenChange={(o) => !o && setEdit(null)}>
        <DialogContent>
          {edit && (
            <>
              <DialogHeader><DialogTitle>{isNew ? "New category" : `Edit ${edit.name}`}</DialogTitle></DialogHeader>
              <form
                className="grid gap-4"
                onSubmit={(e) => {
                  e.preventDefault();
                  if (edit.name.trim().length < 3) return toast("Name needs at least 3 characters", { tone: "error" });
                  a.saveCategory({ ...edit, name: edit.name.trim() });
                  toast(isNew ? "Category added" : "Category saved");
                  setEdit(null);
                }}
              >
                <Field label="Name"><Input value={edit.name} onChange={(e) => setEdit({ ...edit, name: e.target.value })} placeholder="e.g. Astronomy" /></Field>
                <Field label="Description"><Input value={edit.description} onChange={(e) => setEdit({ ...edit, description: e.target.value })} /></Field>
                <Field label="Colour">
                  <div className="flex flex-wrap gap-2">
                    {PASTEL_KEYS.map((k) => (
                      <button type="button" key={k} onClick={() => setEdit({ ...edit, color: k })} aria-label={k} aria-pressed={edit.color === k} className={cn("size-9 rounded-full border-2 cursor-pointer", edit.color === k ? "border-violet-700 ring-2 ring-violet-200" : "border-white")} style={{ background: `linear-gradient(135deg, ${PASTELS[k].from}, ${PASTELS[k].to})` }} />
                    ))}
                  </div>
                </Field>
                <Field label="Icon">
                  <div className="grid grid-cols-8 gap-1.5">
                    {Object.entries(ICONS).slice(0, 32).map(([name, Icon]) => (
                      <button type="button" key={name} onClick={() => setEdit({ ...edit, icon: name })} aria-label={name} aria-pressed={edit.icon === name} className={cn("flex aspect-square items-center justify-center rounded-lg border cursor-pointer", edit.icon === name ? "border-violet-600 bg-violet-50 text-violet-700" : "hover:bg-muted")}>
                        <Icon className="size-4" />
                      </button>
                    ))}
                  </div>
                </Field>
                <Button type="submit">{isNew ? "Add category" : "Save"}</Button>
              </form>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
