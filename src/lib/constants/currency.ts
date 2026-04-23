export const CURRENCY_CODES = ["GTQ", "USD", "EUR"] as const;
export type CurrencyCode = (typeof CURRENCY_CODES)[number];

export const CURRENCIES: Record<
  CurrencyCode,
  { code: CurrencyCode; symbol: string; label: string; locale: string }
> = {
  GTQ: { code: "GTQ", symbol: "Q", label: "Quetzal guatemalteco", locale: "es-GT" },
  USD: { code: "USD", symbol: "$", label: "Dólar estadounidense", locale: "es-US" },
  EUR: { code: "EUR", symbol: "€", label: "Euro", locale: "es-ES" },
};

export const DEFAULT_CURRENCY: CurrencyCode = "GTQ";
