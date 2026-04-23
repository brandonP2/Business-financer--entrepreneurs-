import MonthlyFixedForm from "@/components/entries/MonthlyFixedForm";
import AssetsLiabilitiesForm from "@/components/entries/AssetsLiabilitiesForm";
import {
  upsertAssetsLiabilities as upsertAssetsLiabilitiesRaw,
  upsertMonthlyFixed as upsertMonthlyFixedRaw,
} from "@/app/(app)/entries/actions";

async function upsertMonthlyFixed(fd: FormData): Promise<void> {
  "use server";
  await upsertMonthlyFixedRaw(fd);
}

async function upsertAssetsLiabilities(fd: FormData): Promise<void> {
  "use server";
  await upsertAssetsLiabilitiesRaw(fd);
}
import { getUserCurrency } from "@/lib/queries/profile";
import { createClient } from "@/lib/supabase/server";
import {
  AssetLiabilitySchema, MonthlyFixedSchema,
  type AssetLiability, type MonthlyFixed,
} from "@/lib/schemas/entries";

function currentYearMonth(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
}

type SearchParams = { month?: string };

export default async function MonthlyEntriesPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const params = await searchParams;
  const yearMonth = params.month ?? currentYearMonth();
  const currency = await getUserCurrency();

  const supabase = await createClient();
  const [fixedRes, assetsRes] = await Promise.all([
    supabase
      .from("monthly_fixed")
      .select("id, year_month, fixed_opex_cents, note")
      .eq("year_month", yearMonth)
      .maybeSingle(),
    supabase
      .from("assets_liabilities")
      .select("id, year_month, current_assets_cents, current_liabilities_cents, cash_cents, interest_debt_cents, note")
      .eq("year_month", yearMonth)
      .maybeSingle(),
  ]);

  const fixedParsed = fixedRes.data
    ? MonthlyFixedSchema.safeParse({ ...fixedRes.data, fixed_opex_cents: Number(fixedRes.data.fixed_opex_cents ?? 0) })
    : null;
  const initialFixed: MonthlyFixed | undefined = fixedParsed?.success ? fixedParsed.data : undefined;

  const assetsParsed = assetsRes.data
    ? AssetLiabilitySchema.safeParse({
        ...assetsRes.data,
        current_assets_cents: Number(assetsRes.data.current_assets_cents ?? 0),
        current_liabilities_cents: Number(assetsRes.data.current_liabilities_cents ?? 0),
        cash_cents: Number(assetsRes.data.cash_cents ?? 0),
        interest_debt_cents: Number(assetsRes.data.interest_debt_cents ?? 0),
      })
    : null;
  const initialAssets: AssetLiability | undefined = assetsParsed?.success ? assetsParsed.data : undefined;

  return (
    <div className="flex flex-col gap-8">
      <div>
        <h1
          className="text-2xl font-semibold text-ink"
          style={{ fontFamily: "'Playfair Display', Georgia, serif" }}
        >
          Registro mensual
        </h1>
        <p className="mt-1.5 text-sm text-text-muted">
          Gastos fijos y balance circulante — {yearMonth}.
        </p>
      </div>

      <section className="rounded-2xl bg-surface p-6 ring-1 ring-border shadow-sm">
        <h2
          className="text-base font-semibold text-ink"
          style={{ fontFamily: "'Playfair Display', Georgia, serif" }}
        >
          Gastos fijos
        </h2>
        <div className="mt-5">
          <MonthlyFixedForm currency={currency} yearMonth={yearMonth} initialData={initialFixed} onSubmitAction={upsertMonthlyFixed} />
        </div>
      </section>

      <section className="rounded-2xl bg-surface p-6 ring-1 ring-border shadow-sm">
        <h2
          className="text-base font-semibold text-ink"
          style={{ fontFamily: "'Playfair Display', Georgia, serif" }}
        >
          Activos y pasivos
        </h2>
        <div className="mt-5">
          <AssetsLiabilitiesForm currency={currency} yearMonth={yearMonth} initialData={initialAssets} onSubmitAction={upsertAssetsLiabilities} />
        </div>
      </section>
    </div>
  );
}
