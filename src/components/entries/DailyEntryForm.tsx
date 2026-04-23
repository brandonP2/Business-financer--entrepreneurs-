"use client";

import { useMemo, useState, type FormEvent } from "react";
import { DailyEntrySchema, type DailyEntry } from "@/lib/schemas/entries";
import { CURRENCIES } from "@/lib/constants/currency";
import { parseMoneyToCents } from "@/lib/format/money";
import type { CurrencyCode } from "@/lib/constants/currency";

type FieldErrors = Partial<
  Record<"date" | "revenue_cents" | "cogs_cents" | "variable_opex_cents" | "note", string>
>;

type Props = {
  currency: CurrencyCode;
  initialData?: DailyEntry;
  onSubmitAction?: (fd: FormData) => void;
};

function centsToInput(cents: number | undefined): string {
  if (cents === undefined || cents === null) return "";
  return (cents / 100).toFixed(2);
}

function todayISO(): string {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

export default function DailyEntryForm({
  currency,
  initialData,
  onSubmitAction,
}: Props) {
  const symbol = CURRENCIES[currency].symbol;
  const [errors, setErrors] = useState<FieldErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  const defaults = useMemo(
    () => ({
      date: initialData?.date ?? todayISO(),
      revenue: centsToInput(initialData?.revenue_cents),
      cogs: centsToInput(initialData?.cogs_cents),
      variable: centsToInput(initialData?.variable_opex_cents),
      note: initialData?.note ?? "",
    }),
    [initialData],
  );

  function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const fd = new FormData(form);

    const date = String(fd.get("date") ?? "");
    const revenue_cents = parseMoneyToCents(String(fd.get("revenue") ?? "0"));
    const cogs_cents = parseMoneyToCents(String(fd.get("cogs") ?? "0"));
    const variable_opex_cents = parseMoneyToCents(
      String(fd.get("variable_opex") ?? "0"),
    );
    const rawNote = String(fd.get("note") ?? "").trim();
    const note = rawNote.length > 0 ? rawNote : null;

    const parsed = DailyEntrySchema.safeParse({
      ...(initialData?.id ? { id: initialData.id } : {}),
      date,
      revenue_cents,
      cogs_cents,
      variable_opex_cents,
      note,
    });

    if (!parsed.success) {
      const flat: FieldErrors = {};
      for (const issue of parsed.error.issues) {
        const key = issue.path[0];
        if (
          key === "date" ||
          key === "revenue_cents" ||
          key === "cogs_cents" ||
          key === "variable_opex_cents" ||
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
    outFd.set("date", parsed.data.date);
    outFd.set("revenue_cents", String(parsed.data.revenue_cents));
    outFd.set("cogs_cents", String(parsed.data.cogs_cents));
    outFd.set("variable_opex_cents", String(parsed.data.variable_opex_cents));
    if (parsed.data.note) outFd.set("note", parsed.data.note);

    setIsSubmitting(true);
    try {
      if (onSubmitAction) {
        onSubmitAction(outFd);
      } else {
        // eslint-disable-next-line no-console
        console.log("[mock DailyEntryForm submit]", parsed.data);
      }
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-5" noValidate>
      <Field label="Fecha" htmlFor="date" error={errors.date}>
        <input
          id="date"
          name="date"
          type="date"
          defaultValue={defaults.date}
          required
          className="h-12 w-full rounded-lg border border-zinc-300 bg-white px-3 text-base text-zinc-900 outline-none focus:border-zinc-900 focus:ring-2 focus:ring-zinc-900/10"
        />
      </Field>

      <MoneyField
        label="Ventas"
        name="revenue"
        symbol={symbol}
        defaultValue={defaults.revenue}
        error={errors.revenue_cents}
      />
      <MoneyField
        label="Costo de ventas (COGS)"
        name="cogs"
        symbol={symbol}
        defaultValue={defaults.cogs}
        error={errors.cogs_cents}
      />
      <MoneyField
        label="Gastos variables"
        name="variable_opex"
        symbol={symbol}
        defaultValue={defaults.variable}
        error={errors.variable_opex_cents}
      />

      <Field label="Nota (opcional)" htmlFor="note" error={errors.note}>
        <textarea
          id="note"
          name="note"
          rows={3}
          defaultValue={defaults.note ?? ""}
          maxLength={500}
          className="min-h-[96px] w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-base text-zinc-900 outline-none focus:border-zinc-900 focus:ring-2 focus:ring-zinc-900/10"
          placeholder="Contexto del día, promociones, etc."
        />
      </Field>

      <button
        type="submit"
        disabled={isSubmitting}
        className="mt-2 inline-flex h-14 items-center justify-center rounded-xl bg-zinc-900 px-4 text-base font-semibold text-white transition hover:bg-zinc-800 disabled:cursor-not-allowed disabled:bg-zinc-400"
      >
        {isSubmitting ? "Guardando…" : "Guardar entrada"}
      </button>
    </form>
  );
}

function Field({
  label,
  htmlFor,
  error,
  children,
}: {
  label: string;
  htmlFor: string;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={htmlFor} className="text-sm font-medium text-zinc-700">
        {label}
      </label>
      {children}
      {error ? (
        <p className="text-xs text-red-600" role="alert">
          {error}
        </p>
      ) : null}
    </div>
  );
}

function MoneyField({
  label,
  name,
  symbol,
  defaultValue,
  error,
}: {
  label: string;
  name: string;
  symbol: string;
  defaultValue: string;
  error?: string;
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
      {error ? (
        <p className="text-xs text-red-600" role="alert">
          {error}
        </p>
      ) : null}
    </div>
  );
}
