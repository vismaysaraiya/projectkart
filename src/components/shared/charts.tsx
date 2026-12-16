import { Area, AreaChart, Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { formatINR } from "@/lib/utils";

const BRAND = "#6d28d9";
const axis = { fontSize: 11, fill: "#6b6886" };
const compactINR = (v: number) => (v >= 100000 ? `₹${(v / 100000).toFixed(1)}L` : v >= 1000 ? `₹${(v / 1000).toFixed(v >= 10000 ? 0 : 1)}k` : `₹${v}`);

function TipBox({ active, payload, label, money }: { active?: boolean; payload?: { value: number }[]; label?: string; money?: boolean }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-xl border bg-white px-3 py-2 text-xs shadow-lg">
      <p className="font-semibold text-muted-foreground">{label}</p>
      <p className="text-sm font-extrabold text-foreground">{money ? formatINR(payload[0]!.value) : payload[0]!.value}</p>
    </div>
  );
}

/** Single-series trend (one hue, no legend needed). */
export function TrendArea({ data, dataKey, money = true, height = 220 }: { data: Record<string, unknown>[]; dataKey: string; money?: boolean; height?: number }) {
  return (
    <div style={{ height }} className="w-full">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 8, right: 8, left: -8, bottom: 0 }}>
          <defs>
            <linearGradient id={`g-${dataKey}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={BRAND} stopOpacity={0.22} />
              <stop offset="100%" stopColor={BRAND} stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid vertical={false} stroke="#eeecf6" />
          <XAxis dataKey="month" tick={axis} axisLine={false} tickLine={false} />
          <YAxis tick={axis} axisLine={false} tickLine={false} width={48} tickFormatter={(v: number) => (money ? compactINR(v) : String(v))} allowDecimals={false} />
          <Tooltip content={<TipBox money={money} />} cursor={{ stroke: "#c4b5fd", strokeWidth: 1 }} />
          <Area isAnimationActive={false} type="monotone" dataKey={dataKey} stroke={BRAND} strokeWidth={2} fill={`url(#g-${dataKey})`} activeDot={{ r: 5, stroke: "#fff", strokeWidth: 2 }} dot={{ r: 3, fill: BRAND, stroke: "#fff", strokeWidth: 2 }} />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}

export function TrendBars({ data, dataKey, money = false, height = 220, color = "#2563eb" }: { data: Record<string, unknown>[]; dataKey: string; money?: boolean; height?: number; color?: string }) {
  return (
    <div style={{ height }} className="w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 8, right: 8, left: -8, bottom: 0 }} barCategoryGap="30%">
          <CartesianGrid vertical={false} stroke="#eeecf6" />
          <XAxis dataKey="month" tick={axis} axisLine={false} tickLine={false} />
          <YAxis tick={axis} axisLine={false} tickLine={false} width={48} allowDecimals={false} tickFormatter={(v: number) => (money ? compactINR(v) : String(v))} />
          <Tooltip content={<TipBox money={money} />} cursor={{ fill: "#f5f3ff" }} />
          <Bar isAnimationActive={false} dataKey={dataKey} fill={color} radius={[4, 4, 0, 0]} maxBarSize={36} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

/** Ranked horizontal bars in plain HTML — readable on a 375px screen. */
export function RankBars({ rows, money = true }: { rows: { label: string; value: number; sub?: string }[]; money?: boolean }) {
  const max = Math.max(1, ...rows.map((r) => r.value));
  return (
    <ul className="grid gap-3">
      {rows.map((r) => (
        <li key={r.label} className="grid gap-1" title={`${r.label}: ${money ? formatINR(r.value) : r.value}`}>
          <div className="flex items-baseline justify-between gap-3 text-sm">
            <span className="truncate font-semibold">{r.label}{r.sub && <span className="ml-1.5 text-xs font-normal text-muted-foreground">{r.sub}</span>}</span>
            <span className="shrink-0 font-bold tabular-nums">{money ? formatINR(r.value) : r.value}</span>
          </div>
          <div className="h-2 rounded-full bg-muted">
            <div className="h-2 rounded-full bg-violet-600" style={{ width: `${Math.max(2, (r.value / max) * 100)}%` }} />
          </div>
        </li>
      ))}
    </ul>
  );
}
