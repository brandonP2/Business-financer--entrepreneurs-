import type { DashboardMetrics } from "@/lib/finance/types";
import type { CurrencyCode } from "@/lib/constants/currency";
import { formatMoney } from "@/lib/format/money";
import MetricCard from "./MetricCard";
import type { MetricCardProps } from "./MetricCard";

export interface DashboardMetricsProps {
  metrics: DashboardMetrics;
  currency: CurrencyCode;
}

export default function DashboardMetricsGrid({ metrics, currency }: DashboardMetricsProps) {
  const grossProfitStatus: MetricCardProps["status"] =
    metrics.grossProfitCents > 0 ? "good" : "bad";

  const grossMarginStatus: MetricCardProps["status"] =
    metrics.grossMarginPct >= 30 ? "good" : metrics.grossMarginPct >= 10 ? "warn" : "bad";

  const ebitStatus: MetricCardProps["status"] =
    metrics.ebitCents > 0 ? "good" : "bad";

  const netProfitStatus: MetricCardProps["status"] =
    metrics.netProfitCents > 0 ? "good" : "bad";

  const workingCapitalStatus: MetricCardProps["status"] =
    metrics.workingCapitalCents > 0 ? "good" : metrics.workingCapitalCents === 0 ? "warn" : "bad";

  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
      <MetricCard
        label="Ganancia bruta"
        value={formatMoney(metrics.grossProfitCents, currency)}
        status={grossProfitStatus}
      />
      <MetricCard
        label="Margen bruto"
        value={`${metrics.grossMarginPct.toFixed(1)}%`}
        status={grossMarginStatus}
      />
      <MetricCard
        label="EBIT"
        value={formatMoney(metrics.ebitCents, currency)}
        status={ebitStatus}
      />
      <MetricCard
        label="Ganancia neta"
        value={formatMoney(metrics.netProfitCents, currency)}
        status={netProfitStatus}
      />
      <MetricCard
        label="Capital de trabajo"
        value={formatMoney(metrics.workingCapitalCents, currency)}
        status={workingCapitalStatus}
      />
      <MetricCard
        label="Punto de equilibrio"
        value={
          metrics.breakEvenRevenueCents !== null
            ? formatMoney(metrics.breakEvenRevenueCents, currency)
            : "—"
        }
      />
    </div>
  );
}
