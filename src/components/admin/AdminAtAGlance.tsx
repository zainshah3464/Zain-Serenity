"use client";

type Metric = {
  label: string;
  value: string | number;
  detail: string;
  tone?: "attention" | "positive" | "neutral";
};

type Breakdown = {
  label: string;
  value: number;
  detail?: string;
};

export default function AdminAtAGlance({
  title = "At a glance",
  description = "A live summary of the records currently loaded in this workspace.",
  metrics = [],
  breakdown,
  breakdownTitle = "Operational mix",
}: {
  title?: string;
  description?: string;
  metrics?: Metric[];
  breakdown?: Breakdown[];
  breakdownTitle?: string;
}) {
  const rows = (breakdown ?? []).filter(
    (item) => Number.isFinite(item.value) && item.value >= 0
  );
  const total = rows.reduce((sum, item) => sum + item.value, 0);

  return (
    <section className="space-y-2.5" aria-label={title}>
      <div className="flex flex-wrap items-end justify-between gap-x-3 gap-y-1 px-0.5">
        <div className="min-w-0">
          <h2 className="font-serif text-lg leading-tight tracking-[-.025em] text-[var(--st-forest-ink)] sm:text-xl">
            {title}
          </h2>
          <p className="mt-1 text-[10px] leading-4 text-[var(--st-muted-ink)] sm:text-[11px]">
            {description}
          </p>
        </div>
        <span className="inline-flex shrink-0 items-center gap-1.5 pb-0.5 font-mono text-[8px] uppercase tracking-[.12em] text-[var(--st-muted-ink)]">
          <span className="h-1.5 w-1.5 rounded-full bg-[var(--st-moss-mineral)]" aria-hidden="true" />
          Current view
        </span>
      </div>

      {metrics.length > 0 && <div className="grid min-w-0 grid-cols-2 gap-2 sm:grid-cols-4 sm:gap-3">
        {metrics.slice(0, 4).map((metric) => (
          <article
            key={metric.label}
            className="min-w-0 rounded-xl border border-[var(--st-line)] bg-[var(--st-soft-surface)] px-3 py-3 shadow-[var(--st-shadow-sm)] sm:rounded-2xl sm:px-4 sm:py-3.5"
          >
            <p className="truncate text-[8px] font-semibold uppercase tracking-[.12em] text-[var(--st-muted-ink)] sm:text-[9px] sm:tracking-[.14em]">
              {metric.label}
            </p>
            <p
              className={[
                "mt-2 truncate font-serif text-[clamp(21px,4vw,29px)] leading-none tracking-[-.04em] tabular-nums",
                metric.tone === "attention"
                  ? "text-[var(--st-coral-ink)]"
                  : metric.tone === "positive"
                    ? "text-[var(--st-forest-ink)]"
                    : "text-[var(--st-forest-ink)]",
              ].join(" ")}
            >
              {typeof metric.value === "number"
                ? metric.value.toLocaleString()
                : metric.value}
            </p>
            <p className="mt-1.5 line-clamp-2 min-h-[26px] text-[9px] leading-[1.35] text-[var(--st-muted-ink)]">
              {metric.detail}
            </p>
          </article>
        ))}
      </div>}

      {rows.length > 0 && (
        <article className="rounded-xl border border-[var(--st-line)] bg-[var(--st-soft-surface)] px-3.5 py-3.5 shadow-[var(--st-shadow-sm)] sm:rounded-2xl sm:px-4 sm:py-4">
          <div className="flex items-center justify-between gap-3">
            <h3 className="text-[9px] font-semibold uppercase tracking-[.14em] text-[var(--st-muted-ink)]">
              {breakdownTitle}
            </h3>
            <span className="font-mono text-[9px] tabular-nums text-[var(--st-muted-ink)]">
              {total.toLocaleString()} records
            </span>
          </div>
          <div className="mt-3 grid gap-x-5 gap-y-3 sm:grid-cols-2 xl:grid-cols-3">
            {rows.slice(0, 6).map((item) => {
              const percent = total ? Math.round((item.value / total) * 100) : 0;
              return (
                <div key={item.label} className="min-w-0">
                  <div className="flex items-center justify-between gap-2 text-[10px]">
                    <span className="min-w-0 truncate font-medium text-[var(--st-forest-ink)]">
                      {item.label}
                    </span>
                    <span className="shrink-0 font-mono tabular-nums text-[var(--st-muted-ink)]">
                      {item.value.toLocaleString()} <span className="text-[8px]">· {percent}%</span>
                    </span>
                  </div>
                  <div
                    className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-[var(--st-paper-muted)]"
                    role="img"
                    aria-label={item.label + ": " + item.value + " (" + percent + "%)"}
                  >
                    <span
                      className="block h-full rounded-full bg-[var(--st-moss-mineral)] transition-[width] duration-500 ease-out"
                      style={{ width: percent + "%" }}
                    />
                  </div>
                  {item.detail && (
                    <p className="mt-1 text-[8px] leading-3.5 text-[var(--st-muted-ink)]">
                      {item.detail}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </article>
      )}
    </section>
  );
}
