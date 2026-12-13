export default function FormPageSkeleton() {
  return (
    <div role="status" aria-busy="true" aria-label="Loading form" className="still-form-skeleton">
      <div className="still-form-skeleton-card">
        <span className="still-skeleton-kicker" />
        <span className="still-skeleton-title" />
        <span className="still-skeleton-copy" />
        <div className="still-skeleton-field-grid"><span /><span /></div>
        <span className="still-skeleton-field" />
        <span className="still-skeleton-field" />
        <span className="still-skeleton-action" />
      </div>
      <span className="sr-only">Preparing your form…</span>
    </div>
  );
}
