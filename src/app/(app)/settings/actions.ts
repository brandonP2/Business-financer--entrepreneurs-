"use server";

import { revalidatePath } from "next/cache";
import { CurrencySchema, type Currency } from "@/lib/schemas/entries";
import { createClient } from "@/lib/supabase/server";

export type ActionResult = { ok: true } | { ok: false; error: string };

const GENERIC_ERROR = "No se pudo actualizar la preferencia.";
const AUTH_ERROR = "Debes iniciar sesión para cambiar tu moneda.";

export async function updateCurrencyPreference(currency: Currency): Promise<ActionResult> {
  const parsed = CurrencySchema.safeParse(currency);
  if (!parsed.success) return { ok: false, error: "Moneda inválida." };

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { ok: false, error: AUTH_ERROR };

  const { error } = await supabase
    .from("profiles")
    .upsert({ user_id: user.id, currency: parsed.data }, { onConflict: "user_id" });

  if (error) return { ok: false, error: GENERIC_ERROR };

  revalidatePath("/", "layout");
  return { ok: true };
}
