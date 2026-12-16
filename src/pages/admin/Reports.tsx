import { useStore } from "@/store/AppStore";
import { monthlySeries } from "@/store/selectors";
import { PageHeader } from "@/components/shared/bits";
import { RankBars, TrendArea } from "@/components/shared/charts";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, Td, Th } from "@/components/ui/misc";
import { formatINR } from "@/lib/utils";
import { lineCategory, revenueBy } from "./helpers";

export default function AdminReports() {
  const s = useStore();
  const valid = s.orders.filter((o) => o.status !== "Cancelled");
  const series = monthlySeries(s.orders, 6);
  const byCat = revenueBy(s, (_o, it) => lineCategory(s, it)).map(([id, v]) => ({ label: s.categories.find((c) => c.id === id)?.name ?? id, value: v }));
  const byCity = revenueBy(s, (o) => s.creators.find((c) => c.id === o.creatorId)?.city).map(([k, v]) => ({ label: k, value: v }));
  const byCreator = revenueBy(s, (o) => o.creatorId).map(([id, v]) => {
    const c = s.creators.find((x) => x.id === id)!;
    return { id, studio: c.studio, city: c.city, sales: v, orders: valid.filter((o) => o.creatorId === id).length };
  });
  const topProjects = [...s.projects].filter((p) => p.approvalStatus === "Approved").sort((a, b) => b.sold - a.sold).slice(0, 8);
  const pay = (["UPI", "Card", "COD"] as const).map((m) => ({ label: m === "Card" ? "Debit/Credit card" : m, value: valid.filter((o) => o.paymentMethod === m).length }));
  const del = (["Courier", "Pickup"] as const).map((m) => ({ label: m, value: valid.filter((o) => o.deliveryMethod === m).length }));
  const aov = valid.length ? valid.reduce((x, o) => x + o.total, 0) / valid.length : 0;

  return (
    <div>
      <PageHeader title="Reports" subtitle={`Based on ${valid.length} non-cancelled orders · average order ${formatINR(aov)}`} />
      <Card>
        <CardHeader><CardTitle>Gross sales trend</CardTitle><CardDescription>Monthly order totals, last 6 months</CardDescription></CardHeader>
        <CardContent><TrendArea data={series} dataKey="revenue" height={240} /></CardContent>
      </Card>
      <div className="mt-5 grid gap-5 lg:grid-cols-2">
        <Card><CardHeader><CardTitle>Sales by category</CardTitle><CardDescription>Item value, excluding delivery</CardDescription></CardHeader><CardContent><RankBars rows={byCat} /></CardContent></Card>
        <Card><CardHeader><CardTitle>Sales by creator city</CardTitle><CardDescription>Item value, excluding delivery</CardDescription></CardHeader><CardContent><RankBars rows={byCity} /></CardContent></Card>
        <Card><CardHeader><CardTitle>Payment methods</CardTitle><CardDescription>Number of orders</CardDescription></CardHeader><CardContent><RankBars money={false} rows={pay} /></CardContent></Card>
        <Card><CardHeader><CardTitle>Delivery methods</CardTitle><CardDescription>Number of orders</CardDescription></CardHeader><CardContent><RankBars money={false} rows={del} /></CardContent></Card>
      </div>
      <div className="mt-5 grid gap-5 lg:grid-cols-2">
        <Card>
          <CardHeader><CardTitle>Top creators</CardTitle></CardHeader>
          <CardContent><Table>
            <thead><tr><Th>Creator</Th><Th className="text-right">Orders</Th><Th className="text-right">Sales</Th></tr></thead>
            <tbody>{byCreator.map((r) => <tr key={r.id}><Td><span className="font-semibold">{r.studio}</span><span className="block text-xs text-muted-foreground">{r.city}</span></Td><Td className="text-right">{r.orders}</Td><Td className="text-right font-bold">{formatINR(r.sales)}</Td></tr>)}</tbody>
          </Table></CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle>Top projects</CardTitle><CardDescription>Units sold (catalogue counter, includes sample history)</CardDescription></CardHeader>
          <CardContent><Table>
            <thead><tr><Th>Project</Th><Th className="text-right">Price</Th><Th className="text-right">Sold</Th></tr></thead>
            <tbody>{topProjects.map((p) => <tr key={p.id}><Td className="font-semibold">{p.name}</Td><Td className="text-right">{formatINR(p.price)}</Td><Td className="text-right font-bold">{p.sold}</Td></tr>)}</tbody>
          </Table></CardContent>
        </Card>
      </div>
    </div>
  );
}
