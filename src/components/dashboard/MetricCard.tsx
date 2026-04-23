export interface MetricCardProps {
  label: string;
  value: string;
  sublabel?: string;
  status?: "good" | "warn" | "bad";
}

const borderStyles: Record<NonNullable<MetricCardProps["status"]>, string> = {
  good: "border-l-[3px] border-l-success",
  warn: "border-l-[3px] border-l-warning",
  bad:  "border-l-[3px] border-l-danger",
};

const valueStyles: Record<NonNullable<MetricCardProps["status"]>, string> = {
  good: "text-success",
  warn: "text-warning",
  bad:  "text-danger",
};

export default function MetricCard({ label, value, sublabel, status }: MetricCardProps) {
  return (
    <div
      className={[
        "flex flex-col gap-1.5 rounded-2xl bg-surface p-5 ring-1 ring-border shadow-sm transition-shadow hover:shadow-md",
        status ? borderStyles[status] : "",
      ]
        .filter(Boolean)
        .join(" ")}
    >
      <p className="text-xs font-medium uppercase tracking-wider text-text-muted">
        {label}
      </p>
      <p
        className={[
          "tabular text-2xl font-semibold leading-none",
          status ? valueStyles[status] : "text-ink",
        ].join(" ")}
      >
        {value}
      </p>
      {sublabel ? (
        <p className="text-xs text-text-muted">{sublabel}</p>
      ) : null}
    </div>
  );
}
