"use client";

import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  type TooltipContentProps,
} from "recharts";
import { es } from "date-fns/locale";
import { parse, format } from "date-fns";
import type { MonthlySnapshot } from "@/lib/finance/types";
import type { CurrencyCode } from "@/lib/constants/currency";
import { formatMoney } from "@/lib/format/money";

export interface RevenueChartProps {
  snapshots: MonthlySnapshot[];
  currency: CurrencyCode;
}

function formatYearMonth(yearMonth: string): string {
  try {
    const date = parse(yearMonth, "yyyy-MM", new Date());
    return format(date, "MMM", { locale: es });
  } catch {
    const monthIndex = Number(yearMonth.slice(5, 7)) - 1;
    const names = ["ene","feb","mar","abr","may","jun","jul","ago","sep","oct","nov","dic"];
    return names[monthIndex] ?? yearMonth;
  }
}

function CustomTooltip(props: TooltipContentProps & { currency: CurrencyCode }) {
  const { active, payload, label, currency } = props;
  if (!active || !payload || payload.length === 0) return null;

  return (
    <div className="rounded-xl bg-surface px-4 py-3 text-xs shadow-lg ring-1 ring-border">
      <p className="mb-2 font-semibold text-ink capitalize">{String(label ?? "")}</p>
      {payload.map((entry) => {
        const val = typeof entry.value === "number" ? formatMoney(entry.value, currency) : "—";
        return (
          <p key={String(entry.dataKey)} className="mb-0.5 flex items-center gap-2">
            <span
              className="inline-block h-2 w-2 rounded-full"
              style={{ backgroundColor: entry.color ?? undefined }}
            />
            <span className="text-text-muted">{String(entry.name ?? entry.dataKey)}:</span>
            <span className="font-medium text-text-secondary">{val}</span>
          </p>
        );
      })}
    </div>
  );
}

export default function RevenueChart({ snapshots, currency }: RevenueChartProps) {
  if (snapshots.length < 2) {
    return (
      <div className="rounded-2xl bg-surface p-6 ring-1 ring-border shadow-sm">
        <h2
          className="mb-4 text-base font-semibold text-ink"
          style={{ fontFamily: "'Playfair Display', Georgia, serif" }}
        >
          Tendencia mensual
        </h2>
        <div className="flex h-[180px] items-center justify-center text-sm text-text-muted">
          Registra al menos 2 meses para ver la tendencia.
        </div>
      </div>
    );
  }

  const data = snapshots.map((s) => ({
    month: formatYearMonth(s.yearMonth),
    Ingresos: s.revenueCents,
    COGS: s.cogsCents,
    EBIT: s.ebitCents,
  }));

  return (
    <div className="rounded-2xl bg-surface p-6 ring-1 ring-border shadow-sm">
      <h2
        className="mb-5 text-base font-semibold text-ink"
        style={{ fontFamily: "'Playfair Display', Georgia, serif" }}
      >
        Tendencia mensual
      </h2>
      <ResponsiveContainer width="100%" height={220}>
        <LineChart data={data} margin={{ top: 4, right: 8, left: 8, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#D9CEBF" strokeOpacity={0.5} />
          <XAxis
            dataKey="month"
            tick={{ fontSize: 11, fill: "#8C7E72" }}
            axisLine={false}
            tickLine={false}
          />
          <YAxis
            tick={{ fontSize: 11, fill: "#8C7E72" }}
            axisLine={false}
            tickLine={false}
            tickFormatter={(v: number) => {
              if (Math.abs(v) >= 100000) return `${(v / 100000).toFixed(0)}k`;
              return String(v);
            }}
          />
          <Tooltip content={(props) => <CustomTooltip {...props} currency={currency} />} />
          <Line
            type="monotone"
            dataKey="Ingresos"
            stroke="#212842"
            strokeWidth={2.5}
            dot={false}
            activeDot={{ r: 4, fill: "#212842" }}
          />
          <Line
            type="monotone"
            dataKey="COGS"
            stroke="#B45309"
            strokeWidth={2}
            dot={false}
            activeDot={{ r: 4, fill: "#B45309" }}
          />
          <Line
            type="monotone"
            dataKey="EBIT"
            stroke="#2D6A4F"
            strokeWidth={2}
            dot={false}
            activeDot={{ r: 4, fill: "#2D6A4F" }}
          />
        </LineChart>
      </ResponsiveContainer>
      <div className="mt-4 flex items-center justify-center gap-5">
        {[
          { color: "#212842", label: "Ingresos" },
          { color: "#B45309", label: "COGS" },
          { color: "#2D6A4F", label: "EBIT" },
        ].map(({ color, label }) => (
          <div key={label} className="flex items-center gap-1.5">
            <span
              className="inline-block h-[2.5px] w-5 rounded-full"
              style={{ backgroundColor: color }}
            />
            <span className="text-xs text-text-muted">{label}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
