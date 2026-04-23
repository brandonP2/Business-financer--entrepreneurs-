import type { DailyEntry } from "@/lib/schemas/entries";
import type { CurrencyCode } from "@/lib/constants/currency";
import { formatMoney } from "@/lib/format/money";

type Props = {
  entries: DailyEntry[];
  currency: CurrencyCode;
  deleteAction: (fd: FormData) => void | Promise<void>;
};

function formatDateLabel(iso: string): string {
  const [y, m, d] = iso.split("-").map((n) => Number.parseInt(n, 10));
  if (!y || !m || !d) return iso;
  const date = new Date(Date.UTC(y, m - 1, d));
  return new Intl.DateTimeFormat("es", {
    weekday: "short", day: "2-digit", month: "short", timeZone: "UTC",
  }).format(date);
}

export default function EntriesList({ entries, currency, deleteAction }: Props) {
  if (entries.length === 0) {
    return (
      <div className="rounded-2xl border-2 border-dashed border-border bg-surface/50 p-10 text-center">
        <p className="text-sm text-text-muted">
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
            className="rounded-2xl bg-surface p-5 ring-1 ring-border shadow-sm"
          >
            <header className="flex items-center justify-between">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-text-muted">
                {formatDateLabel(entry.date)}
              </h3>
              <RowActions id={entry.id} deleteAction={deleteAction} />
            </header>
            <dl className="mt-4 grid grid-cols-2 gap-x-4 gap-y-2.5 text-sm">
              <dt className="text-text-muted">Ventas</dt>
              <dd className="tabular text-right font-semibold text-text-primary">
                {formatMoney(entry.revenue_cents, currency)}
              </dd>
              <dt className="text-text-muted">COGS</dt>
              <dd className="tabular text-right font-semibold text-text-primary">
                {formatMoney(entry.cogs_cents, currency)}
              </dd>
              <dt className="text-text-muted">Gastos variables</dt>
              <dd className="tabular text-right font-semibold text-text-primary">
                {formatMoney(entry.variable_opex_cents, currency)}
              </dd>
            </dl>
            {entry.note ? (
              <p className="mt-3 border-t border-border pt-3 text-sm text-text-muted">
                {entry.note}
              </p>
            ) : null}
          </li>
        ))}
      </ul>

      {/* Desktop: table */}
      <div className="hidden overflow-hidden rounded-2xl bg-surface ring-1 ring-border shadow-sm md:block">
        <table className="w-full text-sm">
          <thead className="bg-cream-dark/60 text-left">
            <tr>
              <th className="px-5 py-3.5 text-xs font-semibold uppercase tracking-wider text-text-muted">Fecha</th>
              <th className="px-5 py-3.5 text-right text-xs font-semibold uppercase tracking-wider text-text-muted">Ventas</th>
              <th className="px-5 py-3.5 text-right text-xs font-semibold uppercase tracking-wider text-text-muted">COGS</th>
              <th className="px-5 py-3.5 text-right text-xs font-semibold uppercase tracking-wider text-text-muted">Gastos variables</th>
              <th className="px-5 py-3.5 text-xs font-semibold uppercase tracking-wider text-text-muted">Nota</th>
              <th className="px-5 py-3.5 text-right text-xs font-semibold uppercase tracking-wider text-text-muted">Acciones</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {entries.map((entry) => (
              <tr key={entry.id ?? entry.date} className="transition-colors hover:bg-surface-hover">
                <td className="px-5 py-3.5 font-medium text-text-primary">
                  {formatDateLabel(entry.date)}
                </td>
                <td className="tabular px-5 py-3.5 text-right text-text-primary">
                  {formatMoney(entry.revenue_cents, currency)}
                </td>
                <td className="tabular px-5 py-3.5 text-right text-text-primary">
                  {formatMoney(entry.cogs_cents, currency)}
                </td>
                <td className="tabular px-5 py-3.5 text-right text-text-primary">
                  {formatMoney(entry.variable_opex_cents, currency)}
                </td>
                <td className="px-5 py-3.5 text-text-muted">
                  {entry.note ?? "—"}
                </td>
                <td className="px-5 py-3.5 text-right">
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
  id, deleteAction,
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
        className="inline-flex h-8 items-center rounded-lg px-3 text-xs font-semibold text-danger ring-1 ring-danger/20 transition-colors hover:bg-danger-bg"
      >
        Borrar
      </button>
    </form>
  );
}
