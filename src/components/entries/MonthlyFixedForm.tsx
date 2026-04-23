"use client";

import { useMemo, useState, useTransition, useRef, type FormEvent } from "react";
import { MonthlyFixedSchema, type MonthlyFixed } from "@/lib/schemas/entries";
import { CURRENCIES, type CurrencyCode } from "@/lib/constants/currency";
import { parseMoneyToCents } from "@/lib/format/money";

type FieldErrors = Partial<Record<"year_month" | "fixed_opex_cents" | "note", string>>;

type Props = {
  currency: CurrencyCode;
  yearMonth: string;
  initialData?: MonthlyFixed;
  onSubmitAction?: (fd: FormData) => void;
};

function centsToInput(cents: number | undefined): string {
  if (cents === undefined || cents === null) return "";
  return (cents / 100).toFixed(2);
}

const inputClass =
  "h-12 w-full rounded-xl border border-border bg-surface px-3.5 text-base text-text-primary outline-none transition-colors duration-150 placeholder:text-text-muted focus:border-ink focus:ring-2 focus:ring-ink/10";

export default function MonthlyFixedForm({ currency, yearMonth, initialData, onSubmitAction }: Props) {
  const symbol = CURRENCIES[currency].symbol;
  const [errors, setErrors] = useState<FieldErrors>({});
  const [isPending, startTransition] = useTransition();
  const formRef = useRef<HTMLFormElement>(null);

  const defaults = useMemo(
    () => ({
      year_month: initialData?.year_month ?? yearMonth,
      fixed: centsToInput(initialData?.fixed_opex_cents),
      note: initialData?.note ?? "",
    }),
    [initialData, yearMonth],
  );

  function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const year_month = String(fd.get("year_month") ?? "");
    const fixed_opex_cents = parseMoneyToCents(String(fd.get("fixed_opex") ?? "0"));
    const rawNote = String(fd.get("note") ?? "").trim();
    const note = rawNote.length > 0 ? rawNote : null;

    const parsed = MonthlyFixedSchema.safeParse({
      ...(initialData?.id ? { id: initialData.id } : {}),
      year_month, fixed_opex_cents, note,
    });

    if (!parsed.success) {
      const flat: FieldErrors = {};
      for (const issue of parsed.error.issues) {
        const key = issue.path[0];
        if (key === "year_month" || key === "fixed_opex_cents" || key === "note")
          flat[key] = issue.message;
      }
      setErrors(flat);
      return;
    }

    setErrors({});
    const outFd = new FormData();
    if (parsed.data.id) outFd.set("id", parsed.data.id);
    outFd.set("year_month", parsed.data.year_month);
    outFd.set("fixed_opex_cents", String(parsed.data.fixed_opex_cents));
    if (parsed.data.note) outFd.set("note", parsed.data.note);

    startTransition(async () => {
      if (onSubmitAction) {
        await onSubmitAction(outFd);
        formRef.current?.reset();
      }
    });
  }

  return (
    <form ref={formRef} onSubmit={handleSubmit} className="flex flex-col gap-5" noValidate>
      <div className="flex flex-col gap-2">
        <label htmlFor="year_month" className="text-sm font-medium text-text-secondary">
          Mes
        </label>
        <input
          id="year_month"
          name="year_month"
          type="month"
          defaultValue={defaults.year_month}
          required
          className={inputClass}
        />
        {errors.year_month ? (
          <p className="text-xs text-danger" role="alert">{errors.year_month}</p>
        ) : null}
      </div>

      <div className="flex flex-col gap-2">
        <label htmlFor="fixed_opex" className="text-sm font-medium text-text-secondary">
          Gastos fijos del mes
        </label>
        <div className="relative">
          <span className="pointer-events-none absolute inset-y-0 left-0 flex w-11 items-center justify-center text-sm font-semibold text-text-muted">
            {symbol}
          </span>
          <input
            id="fixed_opex"
            name="fixed_opex"
            type="text"
            inputMode="decimal"
            autoComplete="off"
            defaultValue={defaults.fixed}
            placeholder="0.00"
            className="h-12 w-full rounded-xl border border-border bg-surface pl-11 pr-3.5 text-base text-text-primary tabular outline-none transition-colors duration-150 placeholder:text-text-muted focus:border-ink focus:ring-2 focus:ring-ink/10"
          />
        </div>
        <p className="text-xs text-text-muted">
          Renta, salarios, suscripciones y otros costos que no cambian con las ventas.
        </p>
        {errors.fixed_opex_cents ? (
          <p className="text-xs text-danger" role="alert">{errors.fixed_opex_cents}</p>
        ) : null}
      </div>

      <div className="flex flex-col gap-2">
        <label htmlFor="note" className="text-sm font-medium text-text-secondary">
          Nota (opcional)
        </label>
        <textarea
          id="note"
          name="note"
          rows={3}
          defaultValue={defaults.note ?? ""}
          maxLength={500}
          className="min-h-[96px] w-full rounded-xl border border-border bg-surface px-3.5 py-3 text-base text-text-primary outline-none transition-colors duration-150 focus:border-ink focus:ring-2 focus:ring-ink/10 resize-none"
        />
        {errors.note ? (
          <p className="text-xs text-danger" role="alert">{errors.note}</p>
        ) : null}
      </div>

      <button
        type="submit"
        disabled={isPending}
        className="mt-1 inline-flex h-13 items-center justify-center rounded-xl bg-ink px-6 text-base font-semibold text-cream transition-colors duration-150 hover:bg-ink-hover disabled:cursor-not-allowed disabled:opacity-50"
      >
        {isPending ? "Guardando…" : "Guardar gastos fijos"}
      </button>
    </form>
  );
}
