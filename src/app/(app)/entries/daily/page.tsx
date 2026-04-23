import DailyEntryForm from "@/components/entries/DailyEntryForm";
import EntriesList from "@/components/entries/EntriesList";
import {
  createDailyEntry as createDailyEntryRaw,
  deleteDailyEntry as deleteDailyEntryRaw,
} from "@/app/(app)/entries/actions";

async function createDailyEntry(fd: FormData): Promise<void> {
  "use server";
  await createDailyEntryRaw(fd);
}

async function deleteDailyEntry(fd: FormData): Promise<void> {
  "use server";
  await deleteDailyEntryRaw(fd);
}
import { getUserCurrency } from "@/lib/queries/profile";
import { createClient } from "@/lib/supabase/server";
import { DailyEntrySchema, type DailyEntry } from "@/lib/schemas/entries";

export default async function DailyEntriesPage() {
  const currency = await getUserCurrency();
  const supabase = await createClient();
  const { data } = await supabase
    .from("daily_entries")
    .select("id, date, revenue_cents, cogs_cents, variable_opex_cents, note")
    .order("date", { ascending: false })
    .limit(30);

  const entries: DailyEntry[] = (data ?? [])
    .map((row) => {
      const parsed = DailyEntrySchema.safeParse({
        id: row.id,
        date: row.date,
        revenue_cents: Number(row.revenue_cents ?? 0),
        cogs_cents: Number(row.cogs_cents ?? 0),
        variable_opex_cents: Number(row.variable_opex_cents ?? 0),
        note: row.note ?? null,
      });
      return parsed.success ? parsed.data : null;
    })
    .filter((e): e is DailyEntry => e !== null);

  return (
    <div className="flex flex-col gap-8">
      <div>
        <h1
          className="text-2xl font-semibold text-ink"
          style={{ fontFamily: "'Playfair Display', Georgia, serif" }}
        >
          Registro diario
        </h1>
        <p className="mt-1.5 text-sm text-text-muted">
          Anota ventas, costo de bienes vendidos y gastos variables de cada día.
        </p>
      </div>

      <section className="rounded-2xl bg-surface p-6 ring-1 ring-border shadow-sm">
        <h2
          className="text-base font-semibold text-ink"
          style={{ fontFamily: "'Playfair Display', Georgia, serif" }}
        >
          Nueva entrada
        </h2>
        <div className="mt-5">
          <DailyEntryForm currency={currency} onSubmitAction={createDailyEntry} />
        </div>
      </section>

      <section className="flex flex-col gap-3">
        <h2 className="text-sm font-semibold uppercase tracking-wider text-text-muted">
          Últimas entradas
        </h2>
        <EntriesList entries={entries} currency={currency} deleteAction={deleteDailyEntry} />
      </section>
    </div>
  );
}
