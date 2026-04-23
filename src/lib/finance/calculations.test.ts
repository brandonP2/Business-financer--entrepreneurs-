import { describe, it, expect } from "vitest";
import {
  calcGrossProfit,
  calcGrossMargin,
  calcEBIT,
  calcNetProfit,
  calcWorkingCapital,
  calcBreakEven,
  calcBurnRate,
  calcRunway,
  calcDashboardMetrics,
} from "./calculations";
import type { DailyEntryRow, MonthlyFixedRow, AssetLiabilityRow, MonthlySnapshot } from "./types";

// ---------------------------------------------------------------------------
// Funciones individuales
// ---------------------------------------------------------------------------

describe("calcGrossProfit", () => {
  it("resta COGS a ingresos", () => {
    expect(calcGrossProfit(100_000, 40_000)).toBe(60_000);
  });
  it("puede ser negativo", () => {
    expect(calcGrossProfit(10_000, 15_000)).toBe(-5_000);
  });
});

describe("calcGrossMargin", () => {
  it("calcula porcentaje correctamente", () => {
    expect(calcGrossMargin(60_000, 100_000)).toBe(60);
  });
  it("retorna 0 si ingresos son 0 (sin división por cero)", () => {
    expect(calcGrossMargin(0, 0)).toBe(0);
  });
});

describe("calcEBIT", () => {
  it("resta opex fijo y variable a ganancia bruta", () => {
    expect(calcEBIT(60_000, 20_000, 10_000)).toBe(30_000);
  });
  it("puede ser negativo", () => {
    expect(calcEBIT(10_000, 20_000, 5_000)).toBe(-15_000);
  });
});

describe("calcNetProfit", () => {
  it("resta intereses a EBIT", () => {
    expect(calcNetProfit(30_000, 5_000)).toBe(25_000);
  });
});

describe("calcWorkingCapital", () => {
  it("resta pasivos a activos", () => {
    expect(calcWorkingCapital(100_000, 40_000)).toBe(60_000);
  });
  it("puede ser negativo", () => {
    expect(calcWorkingCapital(30_000, 50_000)).toBe(-20_000);
  });
});

describe("calcBreakEven", () => {
  it("calcula punto de equilibrio correctamente", () => {
    // 20_000 fixed / (60% margin) = 33_333
    expect(calcBreakEven(20_000, 60)).toBe(33_333);
  });
  it("retorna null si margen bruto es 0", () => {
    expect(calcBreakEven(20_000, 0)).toBeNull();
  });
});

describe("calcBurnRate", () => {
  it("promedia solo los meses con pérdida", () => {
    const snapshots: MonthlySnapshot[] = [
      { yearMonth: "2026-01", revenueCents: 100_000, cogsCents: 40_000, variableOpexCents: 10_000, fixedOpexCents: 20_000, ebitCents: 30_000 },
      { yearMonth: "2026-02", revenueCents: 50_000, cogsCents: 40_000, variableOpexCents: 10_000, fixedOpexCents: 20_000, ebitCents: -20_000 },
      { yearMonth: "2026-03", revenueCents: 60_000, cogsCents: 40_000, variableOpexCents: 10_000, fixedOpexCents: 20_000, ebitCents: -10_000 },
    ];
    expect(calcBurnRate(snapshots)).toBe(15_000); // (20k + 10k) / 2
  });
  it("retorna 0 si todos los meses son rentables", () => {
    const snapshots: MonthlySnapshot[] = [
      { yearMonth: "2026-01", revenueCents: 100_000, cogsCents: 40_000, variableOpexCents: 10_000, fixedOpexCents: 20_000, ebitCents: 30_000 },
    ];
    expect(calcBurnRate(snapshots)).toBe(0);
  });
  it("retorna 0 si no hay snapshots", () => {
    expect(calcBurnRate([])).toBe(0);
  });
});

describe("calcRunway", () => {
  it("calcula meses de runway correctamente", () => {
    expect(calcRunway(60_000, 20_000)).toBe(3);
  });
  it("retorna null si burn rate es 0 (negocio rentable)", () => {
    expect(calcRunway(100_000, 0)).toBeNull();
  });
  it("retorna 0 si no hay efectivo disponible", () => {
    expect(calcRunway(0, 10_000)).toBe(0);
  });
});

// ---------------------------------------------------------------------------
// calcDashboardMetrics — integración
// ---------------------------------------------------------------------------

const makeDailyEntry = (
  date: string,
  rev: number,
  cogs: number,
  varOpex: number
): DailyEntryRow => ({
  id: "d-" + date,
  user_id: "u1",
  date,
  revenue_cents: rev,
  cogs_cents: cogs,
  variable_opex_cents: varOpex,
  note: null,
});

const makeMonthlyFixed = (ym: string, fixed: number): MonthlyFixedRow => ({
  id: "m-" + ym,
  user_id: "u1",
  year_month: ym,
  fixed_opex_cents: fixed,
  note: null,
});

const makeAssets = (
  ym: string,
  assets: number,
  liabilities: number,
  cash: number,
  interest: number
): AssetLiabilityRow => ({
  id: "a-" + ym,
  user_id: "u1",
  year_month: ym,
  current_assets_cents: assets,
  current_liabilities_cents: liabilities,
  cash_cents: cash,
  interest_debt_cents: interest,
  note: null,
});

describe("calcDashboardMetrics", () => {
  it("calcula todas las métricas correctamente con datos típicos", () => {
    const daily = [
      makeDailyEntry("2026-01-10", 100_000, 40_000, 10_000),
      makeDailyEntry("2026-01-20", 80_000, 30_000, 8_000),
    ];
    const monthly = [makeMonthlyFixed("2026-01", 20_000)];
    const assets = makeAssets("2026-01", 200_000, 80_000, 50_000, 5_000);

    const m = calcDashboardMetrics(daily, monthly, assets);

    expect(m.totalRevenueCents).toBe(180_000);
    expect(m.grossProfitCents).toBe(110_000); // 180k - 70k cogs
    expect(m.grossMarginPct).toBeCloseTo(61.1, 0);
    expect(m.ebitCents).toBe(72_000); // 110k - 20k fixed - 18k varOpex
    expect(m.netProfitCents).toBe(67_000); // 72k - 5k interest
    expect(m.workingCapitalCents).toBe(120_000); // 200k - 80k
    expect(m.burnRateCents).toBe(0); // EBIT positivo → sin burn
    expect(m.runwayMonths).toBeNull(); // burn rate 0
    expect(m.monthlySnapshots).toHaveLength(1);
  });

  it("retorna valores seguros con datos vacíos", () => {
    const m = calcDashboardMetrics([], [], null);
    expect(m.totalRevenueCents).toBe(0);
    expect(m.grossProfitCents).toBe(0);
    expect(m.grossMarginPct).toBe(0);
    expect(m.breakEvenRevenueCents).toBeNull();
    expect(m.runwayMonths).toBeNull();
    expect(m.monthlySnapshots).toHaveLength(0);
  });
});
