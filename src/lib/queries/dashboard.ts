import { subDays, format, startOfMonth, addMonths } from "date-fns";
import { createClient } from "@/lib/supabase/server";
import { getUserCurrency } from "@/lib/queries/profile";
import type {
  AssetLiabilityRow,
  DailyEntryRow,
  DashboardPeriod,
  DashboardPeriodData,
  MonthlyFixedRow,
} from "@/lib/finance/types";

/** Mapeo de período de análisis → número de días hacia atrás. */
const PERIOD_DAYS: Record<DashboardPeriod, number> = {
  "30d": 30,
  "90d": 90,
  "180d": 180,
  "365d": 365,
};

/**
 * Devuelve el registro más reciente de assets_liabilities del usuario
 * autenticado (RLS filtra por auth.uid()). Retorna null si no hay registros.
 */
export async function getLatestAssetsLiabilities(): Promise<AssetLiabilityRow | null> {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("assets_liabilities")
    .select("*")
    .order("year_month", { ascending: false })
    .limit(1)
    .maybeSingle();

  if (error) {
    throw new Error("Error al cargar datos");
  }

  if (!data) {
    return null;
  }

  const row: AssetLiabilityRow = {
    id: data.id as string,
    user_id: data.user_id as string,
    year_month: data.year_month as string,
    current_assets_cents: data.current_assets_cents as number,
    current_liabilities_cents: data.current_liabilities_cents as number,
    cash_cents: data.cash_cents as number,
    interest_debt_cents: data.interest_debt_cents as number,
    note: (data.note as string | null) ?? null,
  };

  return row;
}

/**
 * Carga todos los datos necesarios para el dashboard en el período indicado.
 *
 * - Consulta `daily_entries` donde date >= startDate (RLS garantiza aislamiento).
 * - Calcula los meses cubiertos y consulta `monthly_fixed` dentro de ese rango.
 * - Obtiene el registro más reciente de `assets_liabilities`.
 * - Lee la moneda preferida del usuario desde `profiles`.
 *
 * Si Supabase devuelve un error se lanza con mensaje genérico.
 * Si el usuario no tiene datos aún se retornan arrays vacíos y latestAssets: null.
 */
export async function getDashboardPeriodData(
  period: DashboardPeriod,
): Promise<DashboardPeriodData> {
  const supabase = await createClient();

  const today = new Date();
  const days = PERIOD_DAYS[period];
  const startDate = subDays(today, days);

  // Formato YYYY-MM-DD para comparar con la columna `date` de daily_entries.
  const startDateStr = format(startDate, "yyyy-MM-dd");

  // ── 1. daily_entries ────────────────────────────────────────────────────────
  const { data: entriesRaw, error: entriesError } = await supabase
    .from("daily_entries")
    .select("*")
    .gte("date", startDateStr)
    .order("date", { ascending: true });

  if (entriesError) {
    throw new Error("Error al cargar datos");
  }

  const dailyEntries: DailyEntryRow[] = (entriesRaw ?? []).map((r) => ({
    id: r.id as string,
    user_id: r.user_id as string,
    date: r.date as string,
    revenue_cents: r.revenue_cents as number,
    cogs_cents: r.cogs_cents as number,
    variable_opex_cents: r.variable_opex_cents as number,
    note: (r.note as string | null) ?? null,
  }));

  // ── 2. Rango de meses cubiertos por el período ───────────────────────────
  // El rango va desde el mes de startDate hasta el mes de hoy (inclusive).
  const firstMonth = startOfMonth(startDate);
  const lastMonth = startOfMonth(today);

  // Construimos la lista de YYYY-MM strings para el IN del query.
  const yearMonths: string[] = [];
  let cursor = firstMonth;
  while (cursor <= lastMonth) {
    yearMonths.push(format(cursor, "yyyy-MM"));
    cursor = addMonths(cursor, 1);
  }

  // ── 3. monthly_fixed ────────────────────────────────────────────────────────
  const { data: fixedRaw, error: fixedError } = await supabase
    .from("monthly_fixed")
    .select("*")
    .in("year_month", yearMonths)
    .order("year_month", { ascending: true });

  if (fixedError) {
    throw new Error("Error al cargar datos");
  }

  const monthlyFixed: MonthlyFixedRow[] = (fixedRaw ?? []).map((r) => ({
    id: r.id as string,
    user_id: r.user_id as string,
    year_month: r.year_month as string,
    fixed_opex_cents: r.fixed_opex_cents as number,
    note: (r.note as string | null) ?? null,
  }));

  // ── 4. assets_liabilities (registro más reciente) ───────────────────────────
  const latestAssets = await getLatestAssetsLiabilities();

  // ── 5. Moneda del usuario ────────────────────────────────────────────────────
  const currency = await getUserCurrency();

  return {
    dailyEntries,
    monthlyFixed,
    latestAssets,
    currency,
  };
}
