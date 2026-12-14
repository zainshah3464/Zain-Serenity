export default function AdminLoginLoading() {
  return (
    <main className="still-admin-auth still-admin-auth-skeleton" role="status" aria-busy="true" aria-label="Loading property administration sign in">
      <div className="still-admin-auth-skeleton-brand">
        <span />
        <div><i /><b /></div>
      </div>
      <section className="still-admin-auth-skeleton-card">
        <span className="still-route-skeleton-line kicker" />
        <span className="still-route-skeleton-line title" />
        <span className="still-route-skeleton-line copy" />
        <div><i /><span /></div>
        <div><i /><span /></div>
        <span className="still-route-skeleton-line action" />
      </section>
      <span className="sr-only">Loading administrator sign in…</span>
    </main>
  );
}
