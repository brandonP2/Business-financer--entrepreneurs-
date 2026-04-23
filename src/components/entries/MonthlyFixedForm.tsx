"use client";

import { useMemo, useState, type FormEvent } from "react";
import {
  MonthlyFixedSchema,
  type MonthlyFixed,
} from "@/lib/schemas/entries";
import { CURRENCIES, type CurrencyCode } from "@/lib/constants/currency";
import { parseMoneyToCents } from "@/lib/format/money";

type FieldErrors = Partial<
  Record<"year_month" | "fixed_opex_cents" | "note", string>
>;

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

export default function MonthlyFixedForm({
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
      fixed: centsToInput(initialData?.fixed_opex_cents),
      note: initialData?.note ?? "",
    }),
    [initialData, yearMonth],
  );

  function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const year_month = String(fd.get("year_month") ?? "");
    const fixed_opex_cents = parseMoneyToCents(
      String(fd.get("fixed_opex") ?? "0"),
    );
    const rawNote = String(fd.get("note") ?? "").trim();
    const note = rawNote.length > 0 ? rawNote : null;

    const parsed = MonthlyFixedSchema.safeParse({
      ...(initialData?.id ? { id: initialData.id } : {}),
      year_month,
      fixed_opex_cents,
      note,
    });

    if (!parsed.success) {
      const flat: FieldErrors = {};
      for (const issue of parsed.error.issues) {
        const key = issue.path[0];
        if (
          key === "year_month" ||
          key === "fixed_opex_cents" ||
          key === "note"
        ) {
          flat[key] = issue.message;
        }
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

    setIsSubmitting(true);
    try {
      if (onSubmitAction) {
        onSubmitAction(outFd);
      } else {
        // eslint-disable-next-line no-console
        console.log("[mock MonthlyFixedForm submit]", parsed.data);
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

      <div className="flex flex-col gap-1.5">
        <label
          htmlFor="fixed_opex"
          className="text-sm font-medium text-zinc-700"
        >
          Gastos fijos del mes
        </label>
        <div className="relative">
          <span className="pointer-events-none absolute inset-y-0 left-0 flex w-10 items-center justify-center text-base font-medium text-zinc-500">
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
            className="h-12 w-full rounded-lg border border-zinc-300 bg-white pl-10 pr-3 text-base text-zinc-900 outline-none focus:border-zinc-900 focus:ring-2 focus:ring-zinc-900/10"
          />
        </div>
        <p className="text-xs text-zinc-500">
          Renta, salarios, suscripciones y otros costos que no cambian con las
          ventas.
        </p>
        {errors.fixed_opex_cents ? (
          <p className="text-xs text-red-600" role="alert">
            {errors.fixed_opex_cents}
          </p>
        ) : null}
      </div>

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
        {isSubmitting ? "Guardando…" : "Guardar gastos fijos"}
      </button>
    </form>
  );
}
