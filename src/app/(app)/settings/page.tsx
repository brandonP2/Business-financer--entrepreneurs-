import CurrencySelector from "@/components/settings/CurrencySelector";
import { updateCurrencyPreference as updateCurrencyPreferenceRaw } from "@/app/(app)/settings/actions";
import type { Currency } from "@/lib/schemas/entries";
import { getUserCurrency } from "@/lib/queries/profile";

async function updateCurrencyPreference(currency: Currency): Promise<void> {
  "use server";
  await updateCurrencyPreferenceRaw(currency);
}

export default async function SettingsPage() {
  const currency = await getUserCurrency();

  return (
    <div className="flex flex-col gap-8">
      <div>
        <h1
          className="text-2xl font-semibold text-ink"
          style={{ fontFamily: "'Playfair Display', Georgia, serif" }}
        >
          Ajustes
        </h1>
        <p className="mt-1.5 text-sm text-text-muted">
          Personaliza cómo se muestran los montos.
        </p>
      </div>

      <section className="rounded-2xl bg-surface p-6 ring-1 ring-border shadow-sm">
        <h2
          className="text-base font-semibold text-ink"
          style={{ fontFamily: "'Playfair Display', Georgia, serif" }}
        >
          Moneda
        </h2>
        <p className="mt-1.5 mb-5 text-sm text-text-muted">
          Selecciona la moneda en la que llevas tu negocio. No se realiza conversión automática.
        </p>
        <CurrencySelector current={currency} onChangeAction={updateCurrencyPreference} />
      </section>
    </div>
  );
}
