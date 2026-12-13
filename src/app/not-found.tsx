import Link from "next/link";
import { ArrowUpRight, Compass } from "lucide-react";

export default function NotFound() {
  return (
    <section className="still-not-found" aria-labelledby="not-found-title">
      <section className="still-not-found-content">
        <p className="eyebrow">STILL / NOT FOUND</p>
        <div className="still-not-found-number" aria-hidden="true">404</div>
        <div className="still-not-found-copy">
          <h1 id="not-found-title">This page took a different turn.</h1>
          <p>The address may have changed, or the page may no longer be here. Let’s get you back to the stay.</p>
          <Link href="/" className="btn btn--volt">
            <Compass size={16} aria-hidden="true" /> RETURN HOME <ArrowUpRight size={15} aria-hidden="true" />
          </Link>
        </div>
      </section>
    </section>
  );
}
