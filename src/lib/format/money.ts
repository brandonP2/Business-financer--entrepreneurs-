import { CURRENCIES, type CurrencyCode } from "@/lib/constants/currency";

/**
 * Formatea un monto almacenado en centavos (integer) a string localizada.
 * Dinero siempre se guarda en centavos para evitar errores de float.
 */
export function formatMoney(cents: number, currency: CurrencyCode): string {
  const { locale, code } = CURRENCIES[currency];
  const amount = cents / 100;
  return new Intl.NumberFormat(locale, {
    style: "currency",
    currency: code,
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount);
}

/** Convierte un string del usuario (ej "1,234.56") a centavos (123456). */
export function parseMoneyToCents(input: string): number {
  const cleaned = input.replace(/[^\d.,-]/g, "").replace(/,/g, "");
  const amount = Number.parseFloat(cleaned);
  if (!Number.isFinite(amount)) return 0;
  return Math.round(amount * 100);
}
