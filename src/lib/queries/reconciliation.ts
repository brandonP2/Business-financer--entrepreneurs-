import { differenceInCalendarDays, getDay, parseISO } from "date-fns";
import { createClient } from "@/lib/supabase/server";

export type ReconciliationStatus = {
  daysSinceLastEntry: number | null;
  needsReminder: boolean;
};

/**
 * Devuelve cuántos días han pasado desde la última entrada diaria del usuario
 * y si corresponde mostrar el recordatorio de conciliación semanal.
 *
 * Regla: recordar si han pasado > 5 días desde la última entrada Y hoy es
 * viernes (5) o sábado (6) — date-fns usa 0=domingo, 6=sábado.
 *
 * Si el usuario no tiene entries, retorna { daysSinceLastEntry: null,
 * needsReminder: false } (no molestar a usuarios nuevos).
 *
 * Nota: no recibe userId como parámetro — confía en RLS vía auth.uid(),
 * garantizando aislamiento multi-tenant incluso si el caller se equivoca.
 */
export async function getReconciliationStatus(): Promise<ReconciliationStatus> {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("daily_entries")
    .select("date")
    .order("date", { ascending: false })
    .limit(1)
    .maybeSingle();

  if (error || !data) {
    return { daysSinceLastEntry: null, needsReminder: false };
  }

  const rawDate: unknown = data.date;
  if (typeof rawDate !== "string") {
    return { daysSinceLastEntry: null, needsReminder: false };
  }

  const lastDate = parseISO(rawDate);
  if (Number.isNaN(lastDate.getTime())) {
    return { daysSinceLastEntry: null, needsReminder: false };
  }

  const today = new Date();
  const daysSinceLastEntry = differenceInCalendarDays(today, lastDate);
  const weekday = getDay(today); // 0=domingo ... 5=viernes, 6=sábado
  const isWeekendTrigger = weekday === 5 || weekday === 6;
  const needsReminder = daysSinceLastEntry > 5 && isWeekendTrigger;

  return { daysSinceLastEntry, needsReminder };
}
