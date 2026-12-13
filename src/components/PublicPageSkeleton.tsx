export default function PublicPageSkeleton({ home = false }: { home?: boolean }) {
  return (
    <div role="status" aria-busy="true" aria-label="Loading page" className={`still-public-skeleton page-shell ${home ? "still-public-skeleton-home" : ""}`}>
      <div className="wrap">
        <div className="skeleton-heading">
          <div className="skeleton-line skeleton-eyebrow" />
          <div className="skeleton-line skeleton-title" />
          <div className="skeleton-line skeleton-description" />
        </div>
        <div className="skeleton-filter-row">
          <div className="skeleton-line" /><div className="skeleton-line" /><div className="skeleton-line" />
        </div>
        <div className="skeleton-card-grid">
          {[0,1,2].map((item) => (
            <article key={item} className="skeleton-card">
              <div className="skeleton-media" />
              <div className="skeleton-card-body">
                <div className="skeleton-line skeleton-eyebrow" />
                <div className="skeleton-line skeleton-card-title" />
                <div className="skeleton-line" />
                <div className="skeleton-line skeleton-short" />
              </div>
            </article>
          ))}
        </div>
      </div>
      <span className="sr-only">Loading content…</span>
    </div>
  );
}
