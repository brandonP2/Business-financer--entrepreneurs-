import type { DailyEntry } from "@/lib/schemas/entries";
import type { CurrencyCode } from "@/lib/constants/currency";
import { formatMoney } from "@/lib/format/money";

type Props = {
  entries: DailyEntry[];
  currency: CurrencyCode;
  deleteAction: (fd: FormData) => void | Promise<void>;
};

function formatDateLabel(iso: string): string {
  // iso esperado YYYY-MM-DD; construir en UTC para evitar shift
  const [y, m, d] = iso.split("-").map((n) => Number.parseInt(n, 10));
  if (!y || !m || !d) return iso;
  const date = new Date(Date.UTC(y, m - 1, d));
  return new Intl.DateTimeFormat("es", {
    weekday: "short",
    day: "2-digit",
    month: "short",
    timeZone: "UTC",
  }).format(date);
}

export default function EntriesList({ entries, currency, deleteAction }: Props) {
  if (entries.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-zinc-300 bg-white p-8 text-center">
        <p className="text-sm text-zinc-600">
          Aún no has registrado movimientos esta semana.
        </p>
      </div>
    );
  }

  return (
    <>
      {/* Mobile: cards */}
      <ul className="flex flex-col gap-3 md:hidden">
        {entries.map((entry) => (
          <li
            key={entry.id ?? entry.date}
            className="rounded-xl bg-white p-4 shadow-sm ring-1 ring-zinc-200"
          >
            <header className="flex items-center justify-between">
              <h3 className="text-sm font-semibold uppercase tracking-wide text-zinc-500">
                {formatDateLabel(entry.date)}
              </h3>
              <RowActions id={entry.id} deleteAction={deleteAction} />
            </header>
            <dl className="mt-3 grid grid-cols-2 gap-x-4 gap-y-2 text-sm">
              <dt className="text-zinc-500">Ventas</dt>
              <dd className="text-right font-medium text-zinc-900">
                {formatMoney(entry.revenue_cents, currency)}
              </dd>
              <dt className="text-zinc-500">COGS</dt>
              <dd className="text-right font-medium text-zinc-900">
                {formatMoney(entry.cogs_cents, currency)}
              </dd>
              <dt className="text-zinc-500">Gastos variables</dt>
              <dd className="text-right font-medium text-zinc-900">
                {formatMoney(entry.variable_opex_cents, currency)}
              </dd>
            </dl>
            {entry.note ? (
              <p className="mt-3 border-t border-zinc-100 pt-3 text-sm text-zinc-600">
                {entry.note}
              </p>
            ) : null}
          </li>
        ))}
      </ul>

      {/* Desktop: table */}
      <div className="hidden overflow-hidden rounded-xl bg-white shadow-sm ring-1 ring-zinc-200 md:block">
        <table className="w-full text-sm">
          <thead className="bg-zinc-50 text-left text-xs font-semibold uppercase tracking-wide text-zinc-500">
            <tr>
              <th className="px-4 py-3">Fecha</th>
              <th className="px-4 py-3 text-right">Ventas</th>
              <th className="px-4 py-3 text-right">COGS</th>
              <th className="px-4 py-3 text-right">Gastos variables</th>
              <th className="px-4 py-3">Nota</th>
              <th className="px-4 py-3 text-right">Acciones</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-100">
            {entries.map((entry) => (
              <tr key={entry.id ?? entry.date}>
                <td className="px-4 py-3 font-medium text-zinc-900">
                  {formatDateLabel(entry.date)}
                </td>
                <td className="px-4 py-3 text-right text-zinc-900">
                  {formatMoney(entry.revenue_cents, currency)}
                </td>
                <td className="px-4 py-3 text-right text-zinc-900">
                  {formatMoney(entry.cogs_cents, currency)}
                </td>
                <td className="px-4 py-3 text-right text-zinc-900">
                  {formatMoney(entry.variable_opex_cents, currency)}
                </td>
                <td className="px-4 py-3 text-zinc-600">
                  {entry.note ?? "—"}
                </td>
                <td className="px-4 py-3 text-right">
                  <RowActions id={entry.id} deleteAction={deleteAction} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}

function RowActions({
  id,
  deleteAction,
}: {
  id: string | undefined;
  deleteAction: (fd: FormData) => void | Promise<void>;
}) {
  if (!id) return null;
  return (
    <form action={deleteAction} className="flex items-center justify-end">
      <input type="hidden" name="id" value={id} />
      <button
        type="submit"
        className="inline-flex h-9 items-center rounded-md px-3 text-xs font-medium text-red-700 ring-1 ring-red-200 hover:bg-red-50"
      >
        Borrar
      </button>
    </form>
  );
}
