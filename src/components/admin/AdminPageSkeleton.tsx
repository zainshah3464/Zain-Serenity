export default function AdminPageSkeleton() {
  return (
    <main aria-busy="true" aria-label="Loading admin workspace" className="min-w-0 space-y-6 p-4 sm:p-6 lg:p-8">
      <div className="animate-pulse space-y-6">
        <header className="space-y-3">
          <div className="h-3 w-28 rounded bg-[var(--st-paper-muted)]" />
          <div className="h-8 w-56 max-w-full rounded bg-[var(--st-paper-muted)]" />
          <div className="h-4 w-80 max-w-full rounded bg-[var(--st-paper-muted)]" />
        </header>
        <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {[0, 1, 2, 3].map((item) => (
            <div key={item} className="space-y-4 rounded-2xl border border-[var(--st-line)] bg-[var(--st-soft-surface)] p-5">
              <div className="h-3 w-24 rounded bg-[var(--st-paper-muted)]" />
              <div className="h-8 w-20 rounded bg-[var(--st-paper-muted)]" />
              <div className="h-3 w-32 rounded bg-[var(--st-paper-muted)]" />
            </div>
          ))}
        </section>
        <section className="overflow-hidden rounded-2xl border border-[var(--st-line)] bg-[var(--st-soft-surface)] p-5">
          <div className="mb-6 h-5 w-40 rounded bg-[var(--st-paper-muted)]" />
          <div className="space-y-4">
            {[0, 1, 2, 3, 4].map((item) => (
              <div key={item} className="grid grid-cols-3 gap-4 border-b border-[var(--st-line)] pb-4 last:border-0">
                <div className="h-3 rounded bg-[var(--st-paper-muted)]" />
                <div className="h-3 rounded bg-[var(--st-paper-muted)]" />
                <div className="h-3 rounded bg-[var(--st-paper-muted)]" />
              </div>
            ))}
          </div>
        </section>
      </div>
      <span className="sr-only">Loading admin content…</span>
    </main>
  );
}
