import { DEFAULT_CURRENCY, type CurrencyCode } from "@/lib/constants/currency";
import { CurrencySchema } from "@/lib/schemas/entries";
import { createClient } from "@/lib/supabase/server";

/** Obtiene la moneda preferida del usuario autenticado. RLS filtra por auth.uid(). */
export async function getUserCurrency(): Promise<CurrencyCode> {
  const supabase = await createClient();
  const { data } = await supabase.from("profiles").select("currency").maybeSingle();
  const parsed = CurrencySchema.safeParse(data?.currency);
  return parsed.success ? parsed.data : DEFAULT_CURRENCY;
}
