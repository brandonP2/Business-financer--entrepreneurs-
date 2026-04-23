import type { CurrencyCode } from "@/lib/constants/currency";
import { formatMoney } from "@/lib/format/money";

export interface RunwayPanelProps {
  burnRateCents: number;
  runwayMonths: number | null;
  cashCents: number;
  currency: CurrencyCode;
}

function RunwayDisplay({ runwayMonths }: { runwayMonths: number | null }) {
  if (runwayMonths === null) {
    return <span className="tabular text-2xl font-semibold text-success">Rentable ✓</span>;
  }
  if (runwayMonths === 0) {
    return <span className="tabular text-2xl font-semibold text-danger">Sin efectivo</span>;
  }
  const colorClass =
    runwayMonths >= 6 ? "text-success" : runwayMonths >= 3 ? "text-warning" : "text-danger";
  return (
    <span className={`tabular text-2xl font-semibold ${colorClass}`}>
      {runwayMonths} {runwayMonths === 1 ? "mes" : "meses"}
    </span>
  );
}

export default function RunwayPanel({
  burnRateCents,
  runwayMonths,
  cashCents,
  currency,
}: RunwayPanelProps) {
  const burnRateDisplay = burnRateCents === 0 ? "—" : formatMoney(burnRateCents, currency);

  return (
    <div className="rounded-2xl bg-surface p-6 ring-1 ring-border shadow-sm">
      <h2
        className="mb-5 text-base font-semibold text-ink"
        style={{ fontFamily: "'Playfair Display', Georgia, serif" }}
      >
        Liquidez
      </h2>
      <div className="grid grid-cols-2 gap-4 divide-x divide-border">
        <div className="flex flex-col gap-1.5">
          <p className="text-xs font-medium uppercase tracking-wider text-text-muted">
            Burn Rate mensual
          </p>
          <p className="tabular text-2xl font-semibold text-ink">{burnRateDisplay}</p>
          <p className="text-xs text-text-muted">
            Efectivo: {formatMoney(cashCents, currency)}
          </p>
        </div>
        <div className="flex flex-col gap-1.5 pl-4">
          <p className="text-xs font-medium uppercase tracking-wider text-text-muted">
            Runway
          </p>
          <RunwayDisplay runwayMonths={runwayMonths} />
          <p className="text-xs text-text-muted">meses de operación</p>
        </div>
      </div>
    </div>
  );
}
