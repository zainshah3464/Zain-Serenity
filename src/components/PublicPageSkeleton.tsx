export default function PublicPageSkeleton() {
  return (
    <main aria-busy="true" aria-label="Loading page" className="min-h-[65vh] bg-[var(--st-warm-paper)] px-4 py-12 sm:px-6 lg:px-10">
      <div className="mx-auto max-w-7xl animate-pulse space-y-10">
        <div className="mx-auto max-w-2xl space-y-4 text-center">
          <div className="mx-auto h-3 w-24 rounded-full bg-[var(--st-paper-muted)]" />
          <div className="mx-auto h-10 w-3/4 rounded-md bg-[var(--st-paper-muted)] sm:h-14" />
          <div className="mx-auto h-4 w-2/3 rounded bg-[var(--st-paper-muted)]" />
        </div>
        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {[0, 1, 2].map((item) => (
            <div key={item} className="overflow-hidden rounded-[var(--st-radius-card)] border border-[var(--st-line)] bg-[var(--st-soft-surface)]">
              <div className="aspect-[4/3] bg-[var(--st-paper-muted)]" />
              <div className="space-y-3 p-5">
                <div className="h-3 w-1/3 rounded bg-[var(--st-paper-muted)]" />
                <div className="h-6 w-2/3 rounded bg-[var(--st-paper-muted)]" />
                <div className="h-3 w-full rounded bg-[var(--st-paper-muted)]" />
                <div className="h-3 w-4/5 rounded bg-[var(--st-paper-muted)]" />
              </div>
            </div>
          ))}
        </div>
      </div>
      <span className="sr-only">Loading content…</span>
    </main>
  );
}
