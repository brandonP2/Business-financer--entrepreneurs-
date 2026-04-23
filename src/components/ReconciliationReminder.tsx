"use client";

import Link from "next/link";
import { useState } from "react";

type Props = {
  needsReminder: boolean;
};

export default function ReconciliationReminder({ needsReminder }: Props) {
  const [dismissed, setDismissed] = useState(false);

  if (!needsReminder || dismissed) return null;

  return (
    <div
      role="status"
      className="flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-amber-900"
    >
      <svg
        aria-hidden="true"
        viewBox="0 0 20 20"
        className="mt-0.5 h-5 w-5 flex-none fill-amber-500"
      >
        <path d="M10 2a8 8 0 100 16 8 8 0 000-16zm0 4a1 1 0 01.993.883L11 7v4a1 1 0 01-1.993.117L9 11V7a1 1 0 011-1zm0 8a1 1 0 110 2 1 1 0 010-2z" />
      </svg>
      <div className="flex-1">
        <p className="text-sm font-medium">
          Es buen momento para conciliar la semana
        </p>
        <p className="mt-0.5 text-sm text-amber-800/80">
          Revisa tus entradas diarias para mantener el panel al día.
        </p>
      </div>
      <div className="flex items-center gap-2">
        <Link
          href="/entries/daily"
          className="inline-flex h-9 items-center rounded-md bg-amber-900 px-3 text-xs font-medium text-amber-50 hover:bg-amber-800"
        >
          Revisar
        </Link>
        <button
          type="button"
          onClick={() => setDismissed(true)}
          aria-label="Cerrar recordatorio"
          className="inline-flex h-9 w-9 items-center justify-center rounded-md text-amber-900 hover:bg-amber-100"
        >
          <svg aria-hidden="true" viewBox="0 0 20 20" className="h-4 w-4 fill-current">
            <path d="M6.28 5.22a.75.75 0 00-1.06 1.06L8.94 10l-3.72 3.72a.75.75 0 101.06 1.06L10 11.06l3.72 3.72a.75.75 0 101.06-1.06L11.06 10l3.72-3.72a.75.75 0 00-1.06-1.06L10 8.94 6.28 5.22z" />
          </svg>
        </button>
      </div>
    </div>
  );
}
