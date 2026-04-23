import type {
  DailyEntryRow,
  MonthlyFixedRow,
  AssetLiabilityRow,
  DashboardMetrics,
  MonthlySnapshot,
} from "./types";

export function calcGrossProfit(revenueCents: number, cogsCents: number): number {
  return revenueCents - cogsCents;
}

export function calcGrossMargin(grossProfitCents: number, revenueCents: number): number {
  if (revenueCents === 0) return 0;
  return (grossProfitCents / revenueCents) * 100;
}

export function calcEBIT(
  grossProfitCents: number,
  fixedOpexCents: number,
  variableOpexCents: number
): number {
  return grossProfitCents - fixedOpexCents - variableOpexCents;
}

export function calcNetProfit(ebitCents: number, interestDebtCents: number): number {
  return ebitCents - interestDebtCents;
}

export function calcWorkingCapital(
  currentAssetsCents: number,
  currentLiabilitiesCents: number
): number {
  return currentAssetsCents - currentLiabilitiesCents;
}

/** Retorna null si el margen bruto es 0 (división por cero) */
export function calcBreakEven(
  fixedOpexCents: number,
  grossMarginPct: number
): number | null {
  if (grossMarginPct === 0) return null;
  return Math.round(fixedOpexCents / (grossMarginPct / 100));
}

/**
 * Burn Rate mensual promedio.
 * Solo cuenta meses con pérdida neta (EBIT < 0).
 * Retorna 0 si el negocio es rentable en todos los meses del período.
 */
export function calcBurnRate(snapshots: MonthlySnapshot[]): number {
  if (snapshots.length === 0) return 0;
  const losingMonths = snapshots.filter((s) => s.ebitCents < 0);
  if (losingMonths.length === 0) return 0;
  const totalBurn = losingMonths.reduce((acc, s) => acc + Math.abs(s.ebitCents), 0);
  return Math.round(totalBurn / losingMonths.length);
}

/** Retorna null si burn rate es 0 (negocio rentable) o si no hay efectivo */
export function calcRunway(cashCents: number, burnRateCents: number): number | null {
  if (burnRateCents <= 0) return null;
  if (cashCents <= 0) return 0;
  return Math.round((cashCents / burnRateCents) * 10) / 10;
}

function getYearMonth(date: string): string {
  return date.slice(0, 7); // "YYYY-MM-DD" → "YYYY-MM"
}

/** Construye snapshots mensuales ordenados cronológicamente */
function buildMonthlySnapshots(
  dailyEntries: DailyEntryRow[],
  monthlyFixed: MonthlyFixedRow[]
): MonthlySnapshot[] {
  const revenueByMonth = new Map<string, { rev: number; cogs: number; varOpex: number }>();

  for (const e of dailyEntries) {
    const ym = getYearMonth(e.date);
    const prev = revenueByMonth.get(ym) ?? { rev: 0, cogs: 0, varOpex: 0 };
    revenueByMonth.set(ym, {
      rev: prev.rev + e.revenue_cents,
      cogs: prev.cogs + e.cogs_cents,
      varOpex: prev.varOpex + e.variable_opex_cents,
    });
  }

  const fixedByMonth = new Map<string, number>();
  for (const m of monthlyFixed) {
    fixedByMonth.set(m.year_month, m.fixed_opex_cents);
  }

  const allMonths = new Set([...revenueByMonth.keys(), ...fixedByMonth.keys()]);
  const snapshots: MonthlySnapshot[] = [];

  for (const ym of allMonths) {
    const r = revenueByMonth.get(ym) ?? { rev: 0, cogs: 0, varOpex: 0 };
    const fixed = fixedByMonth.get(ym) ?? 0;
    const gp = r.rev - r.cogs;
    const ebit = gp - fixed - r.varOpex;
    snapshots.push({
      yearMonth: ym,
      revenueCents: r.rev,
      cogsCents: r.cogs,
      variableOpexCents: r.varOpex,
      fixedOpexCents: fixed,
      ebitCents: ebit,
    });
  }

  return snapshots.sort((a, b) => a.yearMonth.localeCompare(b.yearMonth));
}

/** Calcula todas las métricas del dashboard a partir de los datos del período */
export function calcDashboardMetrics(
  dailyEntries: DailyEntryRow[],
  monthlyFixed: MonthlyFixedRow[],
  latestAssets: AssetLiabilityRow | null
): DashboardMetrics {
  const totalRevenue = dailyEntries.reduce((s, e) => s + e.revenue_cents, 0);
  const totalCogs = dailyEntries.reduce((s, e) => s + e.cogs_cents, 0);
  const totalVarOpex = dailyEntries.reduce((s, e) => s + e.variable_opex_cents, 0);
  const totalFixedOpex = monthlyFixed.reduce((s, m) => s + m.fixed_opex_cents, 0);
  const interestDebt = latestAssets?.interest_debt_cents ?? 0;

  const grossProfit = calcGrossProfit(totalRevenue, totalCogs);
  const grossMargin = calcGrossMargin(grossProfit, totalRevenue);
  const ebit = calcEBIT(grossProfit, totalFixedOpex, totalVarOpex);
  const netProfit = calcNetProfit(ebit, interestDebt);
  const workingCapital = latestAssets
    ? calcWorkingCapital(latestAssets.current_assets_cents, latestAssets.current_liabilities_cents)
    : 0;
  const breakEven = calcBreakEven(totalFixedOpex, grossMargin);

  const snapshots = buildMonthlySnapshots(dailyEntries, monthlyFixed);
  const burnRate = calcBurnRate(snapshots);
  const cashCents = latestAssets?.cash_cents ?? 0;
  const runway = calcRunway(cashCents, burnRate);

  return {
    totalRevenueCents: totalRevenue,
    grossProfitCents: grossProfit,
    grossMarginPct: Math.round(grossMargin * 10) / 10,
    ebitCents: ebit,
    netProfitCents: netProfit,
    workingCapitalCents: workingCapital,
    breakEvenRevenueCents: breakEven,
    burnRateCents: burnRate,
    runwayMonths: runway,
    monthlySnapshots: snapshots,
  };
}
