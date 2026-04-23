"use client";

import { useState, type ChangeEvent } from "react";
import {
  CURRENCIES,
  CURRENCY_CODES,
  type CurrencyCode,
} from "@/lib/constants/currency";

type Props = {
  current: CurrencyCode;
  onChangeAction?: (currency: CurrencyCode) => void | Promise<void>;
};

export default function CurrencySelector({
  current,
  onChangeAction,
}: Props) {
  const [value, setValue] = useState<CurrencyCode>(current);
  const [isSaving, setIsSaving] = useState(false);

  async function handleChange(e: ChangeEvent<HTMLSelectElement>) {
    const next = e.target.value as CurrencyCode;
    setValue(next);
    setIsSaving(true);
    try {
      if (onChangeAction) {
        await onChangeAction(next);
      } else {
        // eslint-disable-next-line no-console
        console.log("[mock CurrencySelector change]", next);
      }
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <div className="flex flex-col gap-1.5">
      <label
        htmlFor="currency"
        className="text-sm font-medium text-zinc-700"
      >
        Moneda
      </label>
      <select
        id="currency"
        name="currency"
        value={value}
        onChange={handleChange}
        disabled={isSaving}
        className="h-12 w-full rounded-lg border border-zinc-300 bg-white px-3 text-base text-zinc-900 outline-none focus:border-zinc-900 focus:ring-2 focus:ring-zinc-900/10 disabled:bg-zinc-100"
      >
        {CURRENCY_CODES.map((code) => {
          const c = CURRENCIES[code];
          return (
            <option key={code} value={code}>
              {c.symbol} — {c.label} ({c.code})
            </option>
          );
        })}
      </select>
      <p className="text-xs text-zinc-500">
        La moneda aplica a todos tus registros. No se hacen conversiones
        automáticas.
      </p>
      {isSaving ? (
        <p className="text-xs text-zinc-500">Guardando…</p>
      ) : null}
    </div>
  );
}
