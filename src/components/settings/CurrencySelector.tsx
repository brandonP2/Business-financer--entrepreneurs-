"use client";

import { useState, useTransition, type ChangeEvent } from "react";
import { CURRENCIES, CURRENCY_CODES, type CurrencyCode } from "@/lib/constants/currency";

type Props = {
  current: CurrencyCode;
  onChangeAction?: (currency: CurrencyCode) => void | Promise<void>;
};

export default function CurrencySelector({ current, onChangeAction }: Props) {
  const [value, setValue] = useState<CurrencyCode>(current);
  const [isPending, startTransition] = useTransition();

  function handleChange(e: ChangeEvent<HTMLSelectElement>) {
    const next = e.target.value as CurrencyCode;
    setValue(next);
    startTransition(async () => {
      if (onChangeAction) await onChangeAction(next);
    });
  }

  return (
    <div className="flex flex-col gap-2">
      <label htmlFor="currency" className="text-sm font-medium text-text-secondary">
        Moneda
      </label>
      <select
        id="currency"
        name="currency"
        value={value}
        onChange={handleChange}
        disabled={isPending}
        className="h-12 w-full rounded-xl border border-border bg-surface px-3.5 text-base text-text-primary outline-none transition-colors duration-150 focus:border-ink focus:ring-2 focus:ring-ink/10 disabled:cursor-not-allowed disabled:opacity-60"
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
      <p className="text-xs text-text-muted">
        La moneda aplica a todos tus registros. No se hacen conversiones automáticas.
      </p>
      {isPending ? (
        <p className="text-xs text-text-muted">Guardando…</p>
      ) : null}
    </div>
  );
}
