"use client";

import { useRouter } from "next/navigation";
import type { DashboardPeriod } from "@/lib/finance/types";

export interface PeriodSelectorProps {
  current: DashboardPeriod;
}

const PERIODS: { label: string; value: DashboardPeriod }[] = [
  { label: "30 días",  value: "30d"  },
  { label: "3 meses",  value: "90d"  },
  { label: "6 meses",  value: "180d" },
  { label: "12 meses", value: "365d" },
];

export default function PeriodSelector({ current }: PeriodSelectorProps) {
  const router = useRouter();

  return (
    <div className="flex items-center gap-1 rounded-xl bg-cream-dark p-1">
      {PERIODS.map(({ label, value }) => {
        const isActive = value === current;
        return (
          <button
            key={value}
            type="button"
            onClick={() => router.push(`?period=${value}`, { scroll: false })}
            className={
              isActive
                ? "rounded-lg bg-ink px-3 py-1.5 text-xs font-semibold text-cream shadow-sm transition-all"
                : "rounded-lg px-3 py-1.5 text-xs font-medium text-text-muted transition-colors hover:text-text-secondary"
            }
          >
            {label}
          </button>
        );
      })}
    </div>
  );
}
