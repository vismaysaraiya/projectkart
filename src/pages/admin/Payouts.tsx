import * as React from "react";
import { Wallet } from "lucide-react";
import { useActions, useStore } from "@/store/AppStore";
import { creatorFinance } from "@/store/selectors";
import { DemoTag, EmptyState, PageHeader, StatCard, StatusBadge } from "@/components/shared/bits";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Table, Td, Th } from "@/components/ui/misc";
import { useToast } from "@/components/ui/toast";
import { formatDate, formatINR } from "@/lib/utils";

export default function AdminPayouts() {
  const s = useStore();
  const a = useActions();
  const toast = useToast();
  const [tab, setTab] = React.useState("queue");
  const queue = s.payouts.filter((p) => p.status !== "Paid").sort((x, y) => x.requestedAt.localeCompare(y.requestedAt));
  const paid = s.payouts.filter((p) => p.status === "Paid").sort((x, y) => (y.paidAt ?? "").localeCompare(x.paidAt ?? ""));
  const balances = s.creators.map((c) => ({ c, f: creatorFinance(s, c.id) })).filter((x) => x.f.available > 0);

  return (
    <div>
      <PageHeader title="Payout management" subtitle={<span className="inline-flex items-center gap-2">Approve creator withdrawals <DemoTag /></span>} />
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-3">
        <StatCard icon={Wallet} label="Requested / processing" value={formatINR(queue.reduce((x, p) => x + p.amount, 0))} hint={`${queue.length} payouts`} tone="amber" />
        <StatCard icon={Wallet} label="Paid out (all time)" value={formatINR(paid.reduce((x, p) => x + p.amount, 0))} hint={`${paid.length} payouts`} tone="emerald" />
        <StatCard icon={Wallet} label="Unrequested balances" value={formatINR(balances.reduce((x, b) => x + b.f.available, 0))} hint={`${balances.length} creators`} tone="violet" />
      </div>
      <Tabs value={tab} onValueChange={setTab} className="mt-5">
        <TabsList className="mb-4 max-w-md">
          <TabsTrigger value="queue">Queue ({queue.length})</TabsTrigger>
          <TabsTrigger value="paid">Paid ({paid.length})</TabsTrigger>
          <TabsTrigger value="balances">Balances</TabsTrigger>
        </TabsList>
      </Tabs>
      {tab === "queue" && (queue.length ? (
        <div className="grid gap-3 md:grid-cols-2">
          {queue.map((p) => {
            const c = s.creators.find((x) => x.id === p.creatorId)!;
            return (
              <Card key={p.id} className="p-4">
                <div className="flex items-start justify-between gap-2">
                  <div><p className="font-bold">{c.studio}</p><p className="text-xs text-muted-foreground">{p.id} · requested {formatDate(p.requestedAt)} · to {c.upi}</p></div>
                  <StatusBadge status={p.status} />
                </div>
                <div className="mt-3 flex items-center justify-between gap-2">
                  <p className="text-2xl font-extrabold">{formatINR(p.amount)}</p>
                  <Button size="sm" variant={p.status === "Requested" ? "default" : "success"} onClick={() => { a.advancePayout(p.id); toast(p.status === "Requested" ? "Payout moved to processing" : "Payout marked as paid (demo)", { description: `${c.studio} · ${formatINR(p.amount)}` }); }}>
                    {p.status === "Requested" ? "Approve" : "Mark paid"}
                  </Button>
                </div>
              </Card>
            );
          })}
        </div>
      ) : <EmptyState icon={Wallet} title="No payouts waiting" text="Creators request payouts from their Earnings screen." />)}
      {tab === "paid" && (
        <Card className="p-2"><Table>
          <thead><tr><Th>Payout</Th><Th>Creator</Th><Th>Paid on</Th><Th>Reference</Th><Th className="text-right">Amount</Th></tr></thead>
          <tbody>{paid.map((p) => <tr key={p.id}><Td className="font-semibold">{p.id}</Td><Td>{s.creators.find((c) => c.id === p.creatorId)?.studio}</Td><Td className="whitespace-nowrap">{p.paidAt && formatDate(p.paidAt)}</Td><Td className="font-mono text-xs">{p.reference}</Td><Td className="text-right font-bold">{formatINR(p.amount)}</Td></tr>)}</tbody>
        </Table></Card>
      )}
      {tab === "balances" && (
        <Card>
          <CardHeader><CardTitle>Creator balances not yet requested</CardTitle></CardHeader>
          <CardContent><Table>
            <thead><tr><Th>Creator</Th><Th className="text-right">Earned</Th><Th className="text-right">Paid</Th><Th className="text-right">Available</Th></tr></thead>
            <tbody>{balances.map(({ c, f }) => <tr key={c.id}><Td>{c.studio}</Td><Td className="text-right">{formatINR(f.earned)}</Td><Td className="text-right">{formatINR(f.paidOut + f.inFlight)}</Td><Td className="text-right font-bold">{formatINR(f.available)}</Td></tr>)}</tbody>
          </Table></CardContent>
        </Card>
      )}
    </div>
  );
}
