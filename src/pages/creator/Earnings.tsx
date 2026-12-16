import * as React from "react";
import { Banknote, Clock, IndianRupee, Wallet } from "lucide-react";
import { useActions, useStore } from "@/store/AppStore";
import { isCompleted, monthlySeries } from "@/store/selectors";
import { PageHeader, StatCard, StatusBadge, DemoTag } from "@/components/shared/bits";
import { TrendBars } from "@/components/shared/charts";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, Td, Th } from "@/components/ui/misc";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useToast } from "@/components/ui/toast";
import { creatorFinance } from "@/store/selectors";
import { formatDate, formatINR } from "@/lib/utils";

export default function CreatorEarnings() {
  const s = useStore();
  const a = useActions();
  const toast = useToast();
  const [open, setOpen] = React.useState(false);
  const me = s.creators.find((c) => c.id === s.currentCreatorId)!;
  const fin = creatorFinance(s, me.id);
  const series = monthlySeries(fin.orders, 6);
  const completed = fin.orders.filter(isCompleted).sort((x, y) => y.createdAt.localeCompare(x.createdAt));
  const payouts = [...fin.payouts].sort((x, y) => y.requestedAt.localeCompare(x.requestedAt));

  return (
    <div>
      <PageHeader title="Earnings & payouts" subtitle={`Payouts go to ${me.upi} (sample UPI ID)`} action={<Button size="sm" variant="success" disabled={fin.available <= 0} onClick={() => setOpen(true)}><Banknote /> Withdraw</Button>} />
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatCard icon={Wallet} label="Available" value={formatINR(fin.available)} hint="Ready to withdraw" tone="emerald" />
        <StatCard icon={Clock} label="In active orders" value={formatINR(fin.pending)} hint="Released on delivery" tone="amber" />
        <StatCard icon={Banknote} label="Paid out" value={formatINR(fin.paidOut)} hint={fin.inFlight ? `${formatINR(fin.inFlight)} processing` : "All settled"} tone="blue" />
        <StatCard icon={IndianRupee} label="Lifetime earned" value={formatINR(fin.earned)} hint={`${completed.length} completed orders`} tone="violet" />
      </div>

      <Card className="mt-5">
        <CardHeader>
          <CardTitle>Monthly earnings</CardTitle>
          <CardDescription>Creator share after {s.settings.commissionRate}% commission, excluding cancelled orders</CardDescription>
        </CardHeader>
        <CardContent><TrendBars data={series} dataKey="earning" money color="#6d28d9" /></CardContent>
      </Card>

      <div className="mt-5 grid gap-5 lg:grid-cols-2">
        <Card>
          <CardHeader><CardTitle>Payout history</CardTitle></CardHeader>
          <CardContent>
            {payouts.length ? (
              <Table>
                <thead><tr><Th>Payout</Th><Th>Requested</Th><Th className="text-right">Amount</Th><Th>Status</Th></tr></thead>
                <tbody>
                  {payouts.map((p) => (
                    <tr key={p.id}>
                      <Td><span className="font-semibold">{p.id}</span>{p.reference && <span className="block font-mono text-[11px] text-muted-foreground">{p.reference}</span>}</Td>
                      <Td className="whitespace-nowrap">{formatDate(p.requestedAt)}</Td>
                      <Td className="text-right font-bold">{formatINR(p.amount)}</Td>
                      <Td><StatusBadge status={p.status} /></Td>
                    </tr>
                  ))}
                </tbody>
              </Table>
            ) : <p className="text-sm text-muted-foreground">No payouts yet.</p>}
          </CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle>Earnings by order</CardTitle></CardHeader>
          <CardContent>
            <Table>
              <thead><tr><Th>Order</Th><Th className="text-right">Sale</Th><Th className="text-right">Fee</Th><Th className="text-right">You earn</Th></tr></thead>
              <tbody>
                {completed.map((o) => (
                  <tr key={o.id}>
                    <Td><span className="font-semibold">{o.id}</span><span className="block text-[11px] text-muted-foreground">{formatDate(o.createdAt)}</span></Td>
                    <Td className="text-right">{formatINR(o.subtotal)}</Td>
                    <Td className="text-right text-muted-foreground">−{formatINR(o.commission)}</Td>
                    <Td className="text-right font-bold text-emerald-700">{formatINR(o.creatorEarning)}</Td>
                  </tr>
                ))}
                {!completed.length && <tr><Td colSpan={4} className="text-muted-foreground">No completed orders yet.</Td></tr>}
              </tbody>
            </Table>
          </CardContent>
        </Card>
      </div>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader>
            <div><DemoTag /></div>
            <DialogTitle>Withdraw {formatINR(fin.available)}?</DialogTitle>
            <DialogDescription>A payout request goes to the admin team. In this demo no money is transferred.</DialogDescription>
          </DialogHeader>
          <div className="mb-4 rounded-xl bg-muted/70 p-3 text-sm">To: <b>{me.upi}</b></div>
          <Button size="lg" className="w-full" onClick={() => { a.requestPayout(me.id, fin.available); setOpen(false); toast("Payout requested", { description: "Admin will process it from the Payouts screen." }); }}>
            Request payout
          </Button>
        </DialogContent>
      </Dialog>
    </div>
  );
}
