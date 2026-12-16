import * as React from "react";
import { Link } from "react-router-dom";
import { BadgeCheck, ExternalLink, Save } from "lucide-react";
import type { City, Creator } from "@/data/types";
import { useActions, useStore } from "@/store/AppStore";
import { PageHeader, Rating } from "@/components/shared/bits";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Avatar } from "@/components/ui/misc";
import { Input, NativeSelect, Textarea } from "@/components/ui/input";
import { Field } from "@/components/ui/label";
import { useToast } from "@/components/ui/toast";
import { cn } from "@/lib/utils";

const CITIES: City[] = ["Ahmedabad", "Gandhinagar", "Surat", "Vadodara", "Mumbai", "Pune", "Bengaluru"];

export default function CreatorProfile() {
  const s = useStore();
  const a = useActions();
  const toast = useToast();
  const me = s.creators.find((c) => c.id === s.currentCreatorId)!;
  const [d, setD] = React.useState<Creator>(me);
  React.useEffect(() => { setD(me); }, [me]);
  const toggleSpec = (name: string) => setD((x) => ({ ...x, specialties: x.specialties.includes(name) ? x.specialties.filter((v) => v !== name) : [...x.specialties, name] }));

  return (
    <div className="mx-auto max-w-3xl">
      <PageHeader title="Studio profile" subtitle="This is what parents see on your store page." action={<Button size="sm" variant="outline" asChild><Link to={`/creators/${me.id}`}><ExternalLink /> View store</Link></Button>} />
      <Card className="mb-5 flex items-center gap-4 p-4">
        <Avatar name={d.name} className="size-16 text-xl" />
        <div className="min-w-0 flex-1">
          <p className="flex items-center gap-1 font-extrabold">{d.studio} {me.verified && <BadgeCheck className="size-4 text-blue-600" />}</p>
          <p className="text-sm text-muted-foreground">{d.area}, {d.city}</p>
          <Rating value={me.rating} count={me.reviews} />
        </div>
      </Card>
      <form
        onSubmit={(e) => { e.preventDefault(); a.updateCreator(d); toast("Profile saved"); }}
        className="grid gap-5"
      >
        <Card className="grid gap-4 p-4 md:p-5">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Your name"><Input value={d.name} onChange={(e) => setD({ ...d, name: e.target.value })} /></Field>
            <Field label="Studio name"><Input value={d.studio} onChange={(e) => setD({ ...d, studio: e.target.value })} /></Field>
            <Field label="City"><NativeSelect value={d.city} onChange={(e) => setD({ ...d, city: e.target.value as City })}>{CITIES.map((c) => <option key={c}>{c}</option>)}</NativeSelect></Field>
            <Field label="Area / locality"><Input value={d.area} onChange={(e) => setD({ ...d, area: e.target.value })} /></Field>
          </div>
          <Field label="About your studio"><Textarea rows={3} value={d.bio} onChange={(e) => setD({ ...d, bio: e.target.value })} /></Field>
          <Field label="Specialties">
            <div className="flex flex-wrap gap-1.5">
              {s.categories.map((c) => (
                <button type="button" key={c.id} onClick={() => toggleSpec(c.name)} aria-pressed={d.specialties.includes(c.name)} className={cn("rounded-full border px-3 py-1.5 text-xs font-semibold cursor-pointer", d.specialties.includes(c.name) ? "border-violet-600 bg-violet-600 text-white" : "bg-white")}>{c.name}</button>
              ))}
            </div>
          </Field>
        </Card>
        <Card className="grid gap-4 p-4 md:p-5">
          <Field label="Pickup instructions" hint="Shown to parents who choose pickup."><Textarea rows={2} value={d.pickupInstructions} onChange={(e) => setD({ ...d, pickupInstructions: e.target.value })} /></Field>
          <Field label="Payout UPI ID" hint="Sample value — demo payouts never transfer money."><Input value={d.upi} onChange={(e) => setD({ ...d, upi: e.target.value })} /></Field>
        </Card>
        <Button type="submit" size="lg"><Save /> Save profile</Button>
      </form>
    </div>
  );
}
