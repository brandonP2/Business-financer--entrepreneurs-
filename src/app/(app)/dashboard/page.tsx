import Link from "next/link";
import ReconciliationReminder from "@/components/ReconciliationReminder";
import { getReconciliationStatus } from "@/lib/queries/reconciliation";

export default async function DashboardPage() {
  const status = await getReconciliationStatus();

  return (
    <div className="flex flex-col gap-6">
      <ReconciliationReminder needsReminder={status.needsReminder} />

      <div>
        <h1 className="text-2xl font-semibold text-zinc-900">Panel</h1>
        <p className="mt-1 text-sm text-zinc-600">
          Bienvenido. Tus métricas financieras aparecerán aquí en el Módulo 2.
        </p>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <Link
          href="/entries/daily"
          className="rounded-xl bg-white p-5 ring-1 ring-zinc-200 transition hover:ring-zinc-400"
        >
          <h2 className="text-sm font-semibold text-zinc-900">Registrar día</h2>
          <p className="mt-1 text-sm text-zinc-600">
            Ventas, COGS y gastos variables de hoy.
          </p>
        </Link>
        <Link
          href="/entries/monthly"
          className="rounded-xl bg-white p-5 ring-1 ring-zinc-200 transition hover:ring-zinc-400"
        >
          <h2 className="text-sm font-semibold text-zinc-900">Registrar mes</h2>
          <p className="mt-1 text-sm text-zinc-600">
            Gastos fijos, activos y pasivos circulantes.
          </p>
        </Link>
      </div>

      {status.daysSinceLastEntry !== null ? (
        <p className="text-xs text-zinc-500">
          Última entrada hace {status.daysSinceLastEntry} día(s).
        </p>
      ) : (
        <p className="text-xs text-zinc-500">Aún no has registrado tu primera entrada.</p>
      )}
    </div>
  );
}
