import * as React from "react";
import { Ban, Search, UserCheck } from "lucide-react";
import { useActions, useStore } from "@/store/AppStore";
import { PageHeader, StatusBadge } from "@/components/shared/bits";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input, NativeSelect } from "@/components/ui/input";
import { Avatar, Table, Td, Th } from "@/components/ui/misc";
import { useToast } from "@/components/ui/toast";
import { formatDate, formatINR } from "@/lib/utils";

export default function AdminCustomers() {
  const s = useStore();
  const a = useActions();
  const toast = useToast();
  const [q, setQ] = React.useState("");
  const [city, setCity] = React.useState("");
  const list = s.customers.filter((c) => (!city || c.city === city) && `${c.name} ${c.email} ${c.phone}`.toLowerCase().includes(q.toLowerCase()));
  const stats = (id: string) => {
    const os = s.orders.filter((o) => o.customerId === id && o.status !== "Cancelled");
    return { n: os.length, spent: os.reduce((x, o) => x + o.total, 0) };
  };

  return (
    <div>
      <PageHeader title="Customers" subtitle={`${s.customers.length} parents registered (sample data)`} />
      <div className="mb-4 flex flex-col gap-2 sm:flex-row">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input className="pl-9" placeholder="Search name, email or phone" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search customers" />
        </div>
        <NativeSelect className="sm:w-48" value={city} onChange={(e) => setCity(e.target.value)} aria-label="Filter by city">
          <option value="">All cities</option>
          {[...new Set(s.customers.map((c) => c.city))].map((c) => <option key={c}>{c}</option>)}
        </NativeSelect>
      </div>

      {/* Mobile cards */}
      <div className="grid gap-2 md:hidden">
        {list.map((c) => {
          const st = stats(c.id);
          return (
            <Card key={c.id} className="flex items-center gap-3 p-3">
              <Avatar name={c.name} />
              <div className="min-w-0 flex-1">
                <p className="flex items-center gap-2 text-sm font-bold">{c.name} <StatusBadge status={c.status} /></p>
                <p className="truncate text-xs text-muted-foreground">{c.city} · {st.n} orders · {formatINR(st.spent)}</p>
              </div>
              <Button size="icon-sm" variant={c.status === "Active" ? "ghost" : "secondary"} aria-label={c.status === "Active" ? `Block ${c.name}` : `Unblock ${c.name}`} onClick={() => { a.setCustomerStatus(c.id, c.status === "Active" ? "Blocked" : "Active"); toast(c.status === "Active" ? `${c.name} blocked` : `${c.name} unblocked`, { tone: "info" }); }}>
                {c.status === "Active" ? <Ban className="text-destructive" /> : <UserCheck />}
              </Button>
            </Card>
          );
        })}
      </div>

      <Card className="hidden p-2 md:block">
        <Table>
          <thead><tr><Th>Customer</Th><Th>City</Th><Th>Children</Th><Th>Joined</Th><Th className="text-right">Orders</Th><Th className="text-right">Spent</Th><Th>Status</Th><Th /></tr></thead>
          <tbody>
            {list.map((c) => {
              const st = stats(c.id);
              return (
                <tr key={c.id} className="hover:bg-muted/40">
                  <Td><div className="flex items-center gap-2.5"><Avatar name={c.name} className="size-8 text-xs" /><div><p className="font-semibold">{c.name}</p><p className="text-xs text-muted-foreground">{c.email}</p></div></div></Td>
                  <Td>{c.city}</Td>
                  <Td className="text-xs">{c.children.map((ch) => `${ch.name} (${ch.schoolClass})`).join(", ")}</Td>
                  <Td className="whitespace-nowrap">{formatDate(c.joined)}</Td>
                  <Td className="text-right">{st.n}</Td>
                  <Td className="text-right font-semibold">{formatINR(st.spent)}</Td>
                  <Td><StatusBadge status={c.status} /></Td>
                  <Td>
                    <Button size="sm" variant={c.status === "Active" ? "ghost" : "secondary"} className={c.status === "Active" ? "text-destructive" : ""} onClick={() => { a.setCustomerStatus(c.id, c.status === "Active" ? "Blocked" : "Active"); toast(c.status === "Active" ? `${c.name} blocked` : `${c.name} unblocked`, { tone: "info" }); }}>
                      {c.status === "Active" ? "Block" : "Unblock"}
                    </Button>
                  </Td>
                </tr>
              );
            })}
          </tbody>
        </Table>
      </Card>
    </div>
  );
}
