"use client";

import { useMemo, useState, type FormEvent } from "react";
import {
  AssetLiabilitySchema,
  type AssetLiability,
} from "@/lib/schemas/entries";
import { CURRENCIES, type CurrencyCode } from "@/lib/constants/currency";
import { parseMoneyToCents } from "@/lib/format/money";

type FieldKey =
  | "year_month"
  | "current_assets_cents"
  | "current_liabilities_cents"
  | "cash_cents"
  | "interest_debt_cents"
  | "note";

type FieldErrors = Partial<Record<FieldKey, string>>;

type Props = {
  currency: CurrencyCode;
  yearMonth: string;
  initialData?: AssetLiability;
  onSubmitAction?: (fd: FormData) => void;
};

function centsToInput(cents: number | undefined): string {
  if (cents === undefined || cents === null) return "";
  return (cents / 100).toFixed(2);
}

export default function AssetsLiabilitiesForm({
  currency,
  yearMonth,
  initialData,
  onSubmitAction,
}: Props) {
  const symbol = CURRENCIES[currency].symbol;
  const [errors, setErrors] = useState<FieldErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  const defaults = useMemo(
    () => ({
      year_month: initialData?.year_month ?? yearMonth,
      current_assets: centsToInput(initialData?.current_assets_cents),
      current_liabilities: centsToInput(initialData?.current_liabilities_cents),
      cash: centsToInput(initialData?.cash_cents),
      interest_debt: centsToInput(initialData?.interest_debt_cents),
      note: initialData?.note ?? "",
    }),
    [initialData, yearMonth],
  );

  function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);

    const year_month = String(fd.get("year_month") ?? "");
    const current_assets_cents = parseMoneyToCents(
      String(fd.get("current_assets") ?? "0"),
    );
    const current_liabilities_cents = parseMoneyToCents(
      String(fd.get("current_liabilities") ?? "0"),
    );
    const cash_cents = parseMoneyToCents(String(fd.get("cash") ?? "0"));
    const interest_debt_cents = parseMoneyToCents(
      String(fd.get("interest_debt") ?? "0"),
    );
    const rawNote = String(fd.get("note") ?? "").trim();
    const note = rawNote.length > 0 ? rawNote : null;

    const parsed = AssetLiabilitySchema.safeParse({
      ...(initialData?.id ? { id: initialData.id } : {}),
      year_month,
      current_assets_cents,
      current_liabilities_cents,
      cash_cents,
      interest_debt_cents,
      note,
    });

    if (!parsed.success) {
      const flat: FieldErrors = {};
      for (const issue of parsed.error.issues) {
        const key = issue.path[0];
        if (
          key === "year_month" ||
          key === "current_assets_cents" ||
          key === "current_liabilities_cents" ||
          key === "cash_cents" ||
          key === "interest_debt_cents" ||
          key === "note"
        ) {
          flat[key as FieldKey] = issue.message;
        }
      }
      setErrors(flat);
      return;
    }

    setErrors({});
    const outFd = new FormData();
    if (parsed.data.id) outFd.set("id", parsed.data.id);
    outFd.set("year_month", parsed.data.year_month);
    outFd.set("current_assets_cents", String(parsed.data.current_assets_cents));
    outFd.set(
      "current_liabilities_cents",
      String(parsed.data.current_liabilities_cents),
    );
    outFd.set("cash_cents", String(parsed.data.cash_cents));
    outFd.set("interest_debt_cents", String(parsed.data.interest_debt_cents));
    if (parsed.data.note) outFd.set("note", parsed.data.note);

    setIsSubmitting(true);
    try {
      if (onSubmitAction) {
        onSubmitAction(outFd);
      } else {
        // eslint-disable-next-line no-console
        console.log("[mock AssetsLiabilitiesForm submit]", parsed.data);
      }
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-5" noValidate>
      <div className="flex flex-col gap-1.5">
        <label
          htmlFor="year_month"
          className="text-sm font-medium text-zinc-700"
        >
          Mes
        </label>
        <input
          id="year_month"
          name="year_month"
          type="month"
          defaultValue={defaults.year_month}
          required
          className="h-12 w-full rounded-lg border border-zinc-300 bg-white px-3 text-base text-zinc-900 outline-none focus:border-zinc-900 focus:ring-2 focus:ring-zinc-900/10"
        />
        {errors.year_month ? (
          <p className="text-xs text-red-600" role="alert">
            {errors.year_month}
          </p>
        ) : null}
      </div>

      <MoneyField
        label="Activos circulantes"
        name="current_assets"
        symbol={symbol}
        defaultValue={defaults.current_assets}
        error={errors.current_assets_cents}
        hint="Cuentas por cobrar, inventario, efectivo y otros activos a corto plazo."
      />
      <MoneyField
        label="Pasivos circulantes"
        name="current_liabilities"
        symbol={symbol}
        defaultValue={defaults.current_liabilities}
        error={errors.current_liabilities_cents}
        hint="Deudas y cuentas por pagar a corto plazo."
      />
      <MoneyField
        label="Efectivo disponible"
        name="cash"
        symbol={symbol}
        defaultValue={defaults.cash}
        error={errors.cash_cents}
        hint="Caja y bancos al cierre del mes."
      />
      <MoneyField
        label="Intereses de deuda"
        name="interest_debt"
        symbol={symbol}
        defaultValue={defaults.interest_debt}
        error={errors.interest_debt_cents}
        hint="Intereses pagados durante el mes por préstamos u otras deudas."
      />

      <div className="flex flex-col gap-1.5">
        <label htmlFor="note" className="text-sm font-medium text-zinc-700">
          Nota (opcional)
        </label>
        <textarea
          id="note"
          name="note"
          rows={3}
          defaultValue={defaults.note ?? ""}
          maxLength={500}
          className="min-h-[96px] w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-base text-zinc-900 outline-none focus:border-zinc-900 focus:ring-2 focus:ring-zinc-900/10"
        />
        {errors.note ? (
          <p className="text-xs text-red-600" role="alert">
            {errors.note}
          </p>
        ) : null}
      </div>

      <button
        type="submit"
        disabled={isSubmitting}
        className="mt-2 inline-flex h-14 items-center justify-center rounded-xl bg-zinc-900 px-4 text-base font-semibold text-white transition hover:bg-zinc-800 disabled:cursor-not-allowed disabled:bg-zinc-400"
      >
        {isSubmitting ? "Guardando…" : "Guardar balance"}
      </button>
    </form>
  );
}

function MoneyField({
  label,
  name,
  symbol,
  defaultValue,
  error,
  hint,
}: {
  label: string;
  name: string;
  symbol: string;
  defaultValue: string;
  error?: string;
  hint?: string;
}) {
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={name} className="text-sm font-medium text-zinc-700">
        {label}
      </label>
      <div className="relative">
        <span className="pointer-events-none absolute inset-y-0 left-0 flex w-10 items-center justify-center text-base font-medium text-zinc-500">
          {symbol}
        </span>
        <input
          id={name}
          name={name}
          type="text"
          inputMode="decimal"
          autoComplete="off"
          defaultValue={defaultValue}
          placeholder="0.00"
          className="h-12 w-full rounded-lg border border-zinc-300 bg-white pl-10 pr-3 text-base text-zinc-900 outline-none focus:border-zinc-900 focus:ring-2 focus:ring-zinc-900/10"
        />
      </div>
      {hint ? <p className="text-xs text-zinc-500">{hint}</p> : null}
      {error ? (
        <p className="text-xs text-red-600" role="alert">
          {error}
        </p>
      ) : null}
    </div>
  );
}
