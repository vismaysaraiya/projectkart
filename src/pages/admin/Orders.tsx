import * as React from "react";
import { Link } from "react-router-dom";
import { Search } from "lucide-react";
import type { OrderStatus } from "@/data/types";
import { useStore } from "@/store/AppStore";
import { PageHeader, StatusBadge } from "@/components/shared/bits";
import { Card } from "@/components/ui/card";
import { Input, NativeSelect } from "@/components/ui/input";
import { Table, Td, Th } from "@/components/ui/misc";
import { formatDate, formatINR } from "@/lib/utils";

const STATUSES: OrderStatus[] = ["Placed", "Confirmed", "In Progress", "Shipped", "Ready for Pickup", "Delivered", "Picked Up", "Cancelled"];

export default function AdminOrders() {
  const s = useStore();
  const [q, setQ] = React.useState("");
  const [status, setStatus] = React.useState("");
  const [method, setMethod] = React.useState("");
  const list = s.orders
    .filter((o) => (!status || o.status === status) && (!method || o.deliveryMethod === method))
    .filter((o) => {
      const cust = s.customers.find((c) => c.id === o.customerId)?.name ?? "";
      const cr = s.creators.find((c) => c.id === o.creatorId)?.studio ?? "";
      return `${o.id} ${cust} ${cr} ${o.items.map((i) => i.name).join(" ")}`.toLowerCase().includes(q.toLowerCase());
    })
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));

  return (
    <div>
      <PageHeader title="Order management" subtitle={`${list.length} of ${s.orders.length} orders`} />
      <div className="mb-4 grid gap-2 sm:grid-cols-[1fr_180px_160px]">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input className="pl-9" placeholder="Order ID, customer, creator, project" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search orders" />
        </div>
        <NativeSelect value={status} onChange={(e) => setStatus(e.target.value)} aria-label="Filter by status"><option value="">All statuses</option>{STATUSES.map((st) => <option key={st}>{st}</option>)}</NativeSelect>
        <NativeSelect value={method} onChange={(e) => setMethod(e.target.value)} aria-label="Filter by delivery"><option value="">All delivery</option><option>Courier</option><option>Pickup</option></NativeSelect>
      </div>

      <div className="grid gap-2 md:hidden">
        {list.map((o) => (
          <Link key={o.id} to={`/admin/orders/${o.id}`} className="rounded-2xl border bg-white p-3.5">
            <div className="flex items-center justify-between"><span className="text-sm font-bold">{o.id}</span><StatusBadge status={o.status} /></div>
            <p className="mt-0.5 line-clamp-1 text-sm">{o.items.map((i) => i.name).join(", ")}</p>
            <div className="mt-1 flex justify-between text-xs text-muted-foreground"><span>{s.customers.find((c) => c.id === o.customerId)?.name} · {o.deliveryMethod}</span><span className="font-bold text-foreground">{formatINR(o.total)}</span></div>
          </Link>
        ))}
      </div>

      <Card className="hidden p-2 md:block">
        <Table>
          <thead><tr><Th>Order</Th><Th>Customer</Th><Th>Creator</Th><Th>Delivery</Th><Th>Payment</Th><Th className="text-right">Total</Th><Th className="text-right">Commission</Th><Th>Status</Th></tr></thead>
          <tbody>
            {list.map((o) => (
              <tr key={o.id} className="hover:bg-muted/40">
                <Td><Link to={`/admin/orders/${o.id}`} className="font-semibold text-primary hover:underline">{o.id}</Link><span className="block text-[11px] text-muted-foreground">{formatDate(o.createdAt)}{o.type === "Custom" && " · Custom"}</span></Td>
                <Td>{s.customers.find((c) => c.id === o.customerId)?.name}</Td>
                <Td>{s.creators.find((c) => c.id === o.creatorId)?.studio}</Td>
                <Td>{o.deliveryMethod}</Td>
                <Td><span className="block">{o.paymentMethod}</span><StatusBadge status={o.paymentStatus} /></Td>
                <Td className="text-right font-semibold">{formatINR(o.total)}</Td>
                <Td className="text-right">{formatINR(o.commission)}</Td>
                <Td><StatusBadge status={o.status} /></Td>
              </tr>
            ))}
          </tbody>
        </Table>
      </Card>
    </div>
  );
}
