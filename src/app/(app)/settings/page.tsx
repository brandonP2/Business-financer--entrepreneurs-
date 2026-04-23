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
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-semibold text-zinc-900">Ajustes</h1>
        <p className="mt-1 text-sm text-zinc-600">
          Personaliza cómo se muestran los montos.
        </p>
      </div>

      <section className="rounded-xl bg-white p-5 ring-1 ring-zinc-200">
        <h2 className="text-sm font-semibold text-zinc-900">Moneda</h2>
        <p className="mt-1 text-sm text-zinc-600">
          Selecciona la moneda en la que llevas tu negocio. No se realiza conversión automática.
        </p>
        <div className="mt-4">
          <CurrencySelector current={currency} onChangeAction={updateCurrencyPreference} />
        </div>
      </section>
    </div>
  );
}
