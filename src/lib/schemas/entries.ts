import { z } from "zod";
import { CURRENCY_CODES } from "@/lib/constants/currency";

export const CurrencySchema = z.enum(CURRENCY_CODES);
export type Currency = z.infer<typeof CurrencySchema>;

const cents = z.number().int().min(0).max(10_000_000_000); // hasta 100M en moneda
const optionalNote = z.string().trim().max(500).optional().nullable();

/** YYYY-MM-DD */
export const DateStringSchema = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/, "Fecha inválida (YYYY-MM-DD)");

/** YYYY-MM */
export const YearMonthSchema = z
  .string()
  .regex(/^\d{4}-(0[1-9]|1[0-2])$/, "Mes inválido (YYYY-MM)");

/** Entrada diaria: ventas, costo de bienes vendidos, gastos variables. */
export const DailyEntrySchema = z.object({
  id: z.string().uuid().optional(),
  date: DateStringSchema,
  revenue_cents: cents,
  cogs_cents: cents,
  variable_opex_cents: cents,
  note: optionalNote,
});
export type DailyEntry = z.infer<typeof DailyEntrySchema>;

/** Gastos fijos por mes (renta, salarios, etc.). */
export const MonthlyFixedSchema = z.object({
  id: z.string().uuid().optional(),
  year_month: YearMonthSchema,
  fixed_opex_cents: cents,
  note: optionalNote,
});
export type MonthlyFixed = z.infer<typeof MonthlyFixedSchema>;

/** Balance circulante por mes: activos, pasivos, efectivo, intereses de deuda. */
export const AssetLiabilitySchema = z.object({
  id: z.string().uuid().optional(),
  year_month: YearMonthSchema,
  current_assets_cents: cents,
  current_liabilities_cents: cents,
  cash_cents: cents,
  interest_debt_cents: cents,
  note: optionalNote,
});
export type AssetLiability = z.infer<typeof AssetLiabilitySchema>;

/** Preferencias de usuario. */
export const ProfileSchema = z.object({
  user_id: z.string().uuid(),
  currency: CurrencySchema,
  display_name: z.string().trim().min(1).max(80).optional().nullable(),
});
export type Profile = z.infer<typeof ProfileSchema>;
