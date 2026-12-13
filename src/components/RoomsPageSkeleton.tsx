export default function RoomsPageSkeleton() {
  return (
    <div role="status" aria-busy="true" aria-label="Loading rooms" className="still-public-skeleton still-rooms-skeleton page-shell">
      <div className="wrap">
        <div className="skeleton-heading skeleton-heading-left">
          <div className="skeleton-line skeleton-eyebrow" />
          <div className="skeleton-line skeleton-title" />
          <div className="skeleton-line skeleton-description" />
        </div>
        <div className="skeleton-filter-row">
          <div className="skeleton-line" /><div className="skeleton-line" />
          <div className="skeleton-line" /><div className="skeleton-line" />
        </div>
        <div className="skeleton-card-grid skeleton-room-grid">
          {[0,1,2,3,4,5].map((item) => (
            <article key={item} className="skeleton-card">
              <div className="skeleton-media" />
              <div className="skeleton-card-body">
                <div className="skeleton-line skeleton-eyebrow" />
                <div className="skeleton-line skeleton-card-title" />
                <div className="skeleton-line" /><div className="skeleton-line skeleton-short" />
                <div className="skeleton-button" />
              </div>
            </article>
          ))}
        </div>
      </div>
      <span className="sr-only">Loading rooms…</span>
    </div>
  );
}
