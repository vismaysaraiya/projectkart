import * as React from "react";
import { Percent, Save } from "lucide-react";
import { useActions, useStore } from "@/store/AppStore";
import { PageHeader, StatCard } from "@/components/shared/bits";
import { RankBars } from "@/components/shared/charts";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Field } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { useToast } from "@/components/ui/toast";
import { formatINR } from "@/lib/utils";

export default function AdminCommission() {
  const s = useStore();
  const a = useActions();
  const toast = useToast();
  const [rate, setRate] = React.useState(s.settings.commissionRate);
  const [fee, setFee] = React.useState(s.settings.courierFee);
  const [free, setFree] = React.useState(s.settings.freeCourierAbove);
  const valid = s.orders.filter((o) => o.status !== "Cancelled");
  const total = valid.reduce((x, o) => x + o.commission, 0);
  const sales = valid.reduce((x, o) => x + o.subtotal, 0);
  const byCreator = s.creators
    .map((c) => ({ label: c.studio, sub: c.city, value: valid.filter((o) => o.creatorId === c.id).reduce((x, o) => x + o.commission, 0) }))
    .filter((r) => r.value > 0)
    .sort((x, y) => y.value - x.value);
  const example = 1000;

  return (
    <div>
      <PageHeader title="Commission & settings" subtitle="Changes apply to new orders. Past orders keep the rate they were placed at." />
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-3">
        <StatCard icon={Percent} label="Commission earned" value={formatINR(total)} hint={`${valid.length} orders`} tone="emerald" />
        <StatCard icon={Percent} label="Effective rate" value={`${sales ? ((total / sales) * 100).toFixed(1) : 0}%`} hint="On item subtotal" tone="violet" />
        <StatCard icon={Percent} label="Current rate" value={`${s.settings.commissionRate}%`} hint="For new orders" tone="blue" />
      </div>

      <div className="mt-5 grid gap-5 lg:grid-cols-2">
        <Card>
          <CardHeader><CardTitle>Platform settings</CardTitle><CardDescription>Demo settings, saved in this browser</CardDescription></CardHeader>
          <CardContent>
            <form
              className="grid gap-4"
              onSubmit={(e) => {
                e.preventDefault();
                if (rate < 0 || rate > 40) return toast("Commission must be between 0% and 40%", { tone: "error" });
                a.updateSettings({ commissionRate: rate, courierFee: Math.max(0, fee), freeCourierAbove: Math.max(0, free) });
                toast("Settings saved");
              }}
            >
              <Field label={`Commission rate: ${rate}%`}>
                <input type="range" min={0} max={30} step={1} value={rate} onChange={(e) => setRate(Number(e.target.value))} className="w-full accent-violet-600" aria-label="Commission rate" />
                <span className="text-xs text-muted-foreground">On a {formatINR(example)} sale: platform {formatINR((example * rate) / 100)}, creator {formatINR(example - (example * rate) / 100)}</span>
              </Field>
              <div className="grid grid-cols-2 gap-3">
                <Field label="Courier fee (₹)"><Input type="number" inputMode="numeric" value={fee} onChange={(e) => setFee(Number(e.target.value))} /></Field>
                <Field label="Free courier above (₹)"><Input type="number" inputMode="numeric" value={free} onChange={(e) => setFree(Number(e.target.value))} /></Field>
              </div>
              <div className="flex items-center justify-between rounded-xl bg-muted/70 p-3">
                <span><span className="block text-sm font-semibold">Cash on Delivery</span><span className="text-xs text-muted-foreground">Offer COD at checkout (saves instantly)</span></span>
                <Switch checked={s.settings.codEnabled} onCheckedChange={(v) => { a.updateSettings({ codEnabled: v }); toast(`COD ${v ? "enabled" : "disabled"}`, { tone: "info" }); }} aria-label="Cash on delivery" />
              </div>
              <Button type="submit"><Save /> Save settings</Button>
            </form>
          </CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle>Commission by creator</CardTitle></CardHeader>
          <CardContent><RankBars rows={byCreator} /></CardContent>
        </Card>
      </div>
    </div>
  );
}
