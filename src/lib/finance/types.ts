import type { CurrencyCode } from "@/lib/constants/currency";

/** Fila de daily_entries tal como llega de Supabase */
export interface DailyEntryRow {
  id: string;
  user_id: string;
  date: string; // YYYY-MM-DD
  revenue_cents: number;
  cogs_cents: number;
  variable_opex_cents: number;
  note: string | null;
}

/** Fila de monthly_fixed tal como llega de Supabase */
export interface MonthlyFixedRow {
  id: string;
  user_id: string;
  year_month: string; // YYYY-MM
  fixed_opex_cents: number;
  note: string | null;
}

/** Fila de assets_liabilities tal como llega de Supabase */
export interface AssetLiabilityRow {
  id: string;
  user_id: string;
  year_month: string; // YYYY-MM
  current_assets_cents: number;
  current_liabilities_cents: number;
  cash_cents: number;
  interest_debt_cents: number;
  note: string | null;
}

/** Totales agregados por mes para el gráfico de tendencia */
export interface MonthlySnapshot {
  yearMonth: string; // YYYY-MM
  revenueCents: number;
  cogsCents: number;
  variableOpexCents: number;
  fixedOpexCents: number;
  ebitCents: number;
}

/** Métricas financieras calculadas para el período seleccionado */
export interface DashboardMetrics {
  /** Ingresos totales del período (centavos) */
  totalRevenueCents: number;
  /** Ganancia Bruta = Ingresos − COGS (centavos) */
  grossProfitCents: number;
  /** Margen Bruto = Ganancia Bruta / Ingresos × 100 (porcentaje, 0–100) */
  grossMarginPct: number;
  /** EBIT = Ganancia Bruta − (OpEx Fijos + Variables) (centavos) */
  ebitCents: number;
  /** Ganancia Neta = EBIT − Intereses de deuda (centavos) */
  netProfitCents: number;
  /** Capital de Trabajo = Activos Circulantes − Pasivos Circulantes (centavos) */
  workingCapitalCents: number;
  /** Punto de Equilibrio = Costos Fijos / Margen Bruto decimal (centavos de ingresos necesarios) */
  breakEvenRevenueCents: number | null; // null si margen bruto es 0
  /** Burn Rate mensual promedio (centavos/mes). Positivo = gasto neto, 0 si el negocio es rentable */
  burnRateCents: number;
  /** Runway = Efectivo / Burn Rate (meses). null si burn rate ≤ 0 (rentable) o sin efectivo */
  runwayMonths: number | null;
  /** Snapshots mensuales para el gráfico */
  monthlySnapshots: MonthlySnapshot[];
}

/** Período de análisis seleccionable en el dashboard */
export type DashboardPeriod = "30d" | "90d" | "180d" | "365d";

export interface DashboardPeriodData {
  dailyEntries: DailyEntryRow[];
  monthlyFixed: MonthlyFixedRow[];
  latestAssets: AssetLiabilityRow | null;
  currency: CurrencyCode;
}
