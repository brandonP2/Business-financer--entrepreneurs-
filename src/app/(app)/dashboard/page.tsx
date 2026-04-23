import Link from "next/link";
import ReconciliationReminder from "@/components/ReconciliationReminder";
import DashboardMetricsGrid from "@/components/dashboard/DashboardMetrics";
import RunwayPanel from "@/components/dashboard/RunwayPanel";
import RevenueChart from "@/components/dashboard/RevenueChart";
import PeriodSelector from "@/components/dashboard/PeriodSelector";
import { getReconciliationStatus } from "@/lib/queries/reconciliation";
import { getDashboardPeriodData } from "@/lib/queries/dashboard";
import { calcDashboardMetrics } from "@/lib/finance/calculations";
import type { DashboardPeriod } from "@/lib/finance/types";

const VALID_PERIODS: DashboardPeriod[] = ["30d", "90d", "180d", "365d"];

function isPeriod(value: unknown): value is DashboardPeriod {
  return VALID_PERIODS.includes(value as DashboardPeriod);
}

export default async function DashboardPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  const rawPeriod = params.period;
  const period: DashboardPeriod = isPeriod(rawPeriod) ? rawPeriod : "30d";

  const [reconciliation, periodData] = await Promise.all([
    getReconciliationStatus(),
    getDashboardPeriodData(period),
  ]);

  const metrics = calcDashboardMetrics(
    periodData.dailyEntries,
    periodData.monthlyFixed,
    periodData.latestAssets,
  );

  const hasData =
    periodData.dailyEntries.length > 0 || periodData.monthlyFixed.length > 0;

  return (
    <div className="flex flex-col gap-8">
      <ReconciliationReminder needsReminder={reconciliation.needsReminder} />

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <h1
          className="text-2xl font-semibold text-ink"
          style={{ fontFamily: "'Playfair Display', Georgia, serif" }}
        >
          Panel
        </h1>
        <PeriodSelector current={period} />
      </div>

      {!hasData ? (
        <div className="flex flex-col items-center gap-5 rounded-2xl bg-surface px-8 py-14 text-center ring-1 ring-border shadow-sm">
          <p className="text-base font-semibold text-ink">Sin datos para este período</p>
          <p className="max-w-xs text-sm text-text-muted">
            Registra tu primera entrada diaria o mensual para ver tus métricas financieras.
          </p>
          <div className="mt-1 flex gap-3">
            <Link
              href="/entries/daily"
              className="inline-flex h-10 items-center rounded-xl bg-ink px-5 text-sm font-semibold text-cream transition-colors hover:bg-ink-hover"
            >
              Registrar día
            </Link>
            <Link
              href="/entries/monthly"
              className="inline-flex h-10 items-center rounded-xl border border-border bg-surface px-5 text-sm font-medium text-text-secondary transition-colors hover:bg-surface-hover"
            >
              Registrar mes
            </Link>
          </div>
        </div>
      ) : (
        <>
          <DashboardMetricsGrid metrics={metrics} currency={periodData.currency} />
          <RunwayPanel
            burnRateCents={metrics.burnRateCents}
            runwayMonths={metrics.runwayMonths}
            cashCents={periodData.latestAssets?.cash_cents ?? 0}
            currency={periodData.currency}
          />
          <RevenueChart snapshots={metrics.monthlySnapshots} currency={periodData.currency} />
        </>
      )}

      {reconciliation.daysSinceLastEntry !== null ? (
        <p className="text-xs text-text-muted">
          Última entrada hace {reconciliation.daysSinceLastEntry} día(s).
        </p>
      ) : null}
    </div>
  );
}
