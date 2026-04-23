"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import {
  AssetLiabilitySchema,
  DailyEntrySchema,
  MonthlyFixedSchema,
} from "@/lib/schemas/entries";
import { createClient } from "@/lib/supabase/server";

export type ActionResult<T = undefined> =
  | { ok: true; data: T }
  | { ok: false; error: string };

const GENERIC_ERROR = "No se pudo completar la operación. Intenta de nuevo.";
const AUTH_ERROR = "Debes iniciar sesión para realizar esta acción.";

function firstIssue(error: z.ZodError): string {
  return error.issues[0]?.message ?? "Datos inválidos.";
}

function centsFromForm(formData: FormData, key: string): number {
  const raw = formData.get(key);
  if (typeof raw !== "string") return 0;
  const n = Number.parseInt(raw, 10);
  return Number.isFinite(n) && n >= 0 ? n : 0;
}

function strFromForm(formData: FormData, key: string): string | undefined {
  const raw = formData.get(key);
  return typeof raw === "string" ? raw : undefined;
}

function noteFromForm(formData: FormData): string | null {
  const raw = formData.get("note");
  if (typeof raw !== "string") return null;
  const trimmed = raw.trim();
  return trimmed.length > 0 ? trimmed : null;
}

async function requireUserId(): Promise<
  { ok: true; id: string; supabase: Awaited<ReturnType<typeof createClient>> }
  | { ok: false; error: string }
> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { ok: false, error: AUTH_ERROR };
  return { ok: true, id: user.id, supabase };
}

// ============================================================
// Daily entries
// ============================================================

export async function createDailyEntry(formData: FormData): Promise<ActionResult<{ id: string }>> {
  const payload = {
    date: strFromForm(formData, "date") ?? "",
    revenue_cents: centsFromForm(formData, "revenue_cents"),
    cogs_cents: centsFromForm(formData, "cogs_cents"),
    variable_opex_cents: centsFromForm(formData, "variable_opex_cents"),
    note: noteFromForm(formData),
  };
  const parsed = DailyEntrySchema.safeParse(payload);
  if (!parsed.success) return { ok: false, error: firstIssue(parsed.error) };

  const auth = await requireUserId();
  if (!auth.ok) return { ok: false, error: auth.error };

  const { id: _omit, ...rest } = parsed.data;
  const { data, error } = await auth.supabase
    .from("daily_entries")
    .insert({ ...rest, user_id: auth.id })
    .select("id")
    .single();

  if (error || !data) return { ok: false, error: GENERIC_ERROR };

  revalidatePath("/entries/daily");
  return { ok: true, data: { id: data.id as string } };
}

export async function updateDailyEntry(formData: FormData): Promise<ActionResult> {
  const id = strFromForm(formData, "id") ?? "";
  const idCheck = z.string().uuid().safeParse(id);
  if (!idCheck.success) return { ok: false, error: "Identificador inválido." };

  const payload = {
    date: strFromForm(formData, "date") ?? "",
    revenue_cents: centsFromForm(formData, "revenue_cents"),
    cogs_cents: centsFromForm(formData, "cogs_cents"),
    variable_opex_cents: centsFromForm(formData, "variable_opex_cents"),
    note: noteFromForm(formData),
  };
  const parsed = DailyEntrySchema.safeParse(payload);
  if (!parsed.success) return { ok: false, error: firstIssue(parsed.error) };

  const auth = await requireUserId();
  if (!auth.ok) return { ok: false, error: auth.error };

  const { id: _omit, ...rest } = parsed.data;
  const { error } = await auth.supabase.from("daily_entries").update(rest).eq("id", id);
  if (error) return { ok: false, error: GENERIC_ERROR };

  revalidatePath("/entries/daily");
  return { ok: true, data: undefined };
}

export async function deleteDailyEntry(formData: FormData): Promise<ActionResult> {
  const id = strFromForm(formData, "id") ?? "";
  const idCheck = z.string().uuid().safeParse(id);
  if (!idCheck.success) return { ok: false, error: "Identificador inválido." };

  const auth = await requireUserId();
  if (!auth.ok) return { ok: false, error: auth.error };

  const { error } = await auth.supabase.from("daily_entries").delete().eq("id", id);
  if (error) return { ok: false, error: GENERIC_ERROR };

  revalidatePath("/entries/daily");
  return { ok: true, data: undefined };
}

// ============================================================
// Monthly fixed
// ============================================================

export async function upsertMonthlyFixed(formData: FormData): Promise<ActionResult> {
  const payload = {
    year_month: strFromForm(formData, "year_month") ?? "",
    fixed_opex_cents: centsFromForm(formData, "fixed_opex_cents"),
    note: noteFromForm(formData),
  };
  const parsed = MonthlyFixedSchema.safeParse(payload);
  if (!parsed.success) return { ok: false, error: firstIssue(parsed.error) };

  const auth = await requireUserId();
  if (!auth.ok) return { ok: false, error: auth.error };

  const { id: _omit, ...rest } = parsed.data;
  const { error } = await auth.supabase
    .from("monthly_fixed")
    .upsert({ ...rest, user_id: auth.id }, { onConflict: "user_id,year_month" });

  if (error) return { ok: false, error: GENERIC_ERROR };

  revalidatePath("/entries/monthly");
  return { ok: true, data: undefined };
}

// ============================================================
// Assets & liabilities
// ============================================================

export async function upsertAssetsLiabilities(formData: FormData): Promise<ActionResult> {
  const payload = {
    year_month: strFromForm(formData, "year_month") ?? "",
    current_assets_cents: centsFromForm(formData, "current_assets_cents"),
    current_liabilities_cents: centsFromForm(formData, "current_liabilities_cents"),
    cash_cents: centsFromForm(formData, "cash_cents"),
    interest_debt_cents: centsFromForm(formData, "interest_debt_cents"),
    note: noteFromForm(formData),
  };
  const parsed = AssetLiabilitySchema.safeParse(payload);
  if (!parsed.success) return { ok: false, error: firstIssue(parsed.error) };

  const auth = await requireUserId();
  if (!auth.ok) return { ok: false, error: auth.error };

  const { id: _omit, ...rest } = parsed.data;
  const { error } = await auth.supabase
    .from("assets_liabilities")
    .upsert({ ...rest, user_id: auth.id }, { onConflict: "user_id,year_month" });

  if (error) return { ok: false, error: GENERIC_ERROR };

  revalidatePath("/entries/monthly");
  return { ok: true, data: undefined };
}
