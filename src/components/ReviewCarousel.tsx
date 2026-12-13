"use client";

import { useEffect, useRef } from "react";
import { ArrowUpRight, ShieldCheck } from "lucide-react";
import Link from "next/link";
import { trackViewReviews } from "@/lib/ga4";

export default function ReviewCarousel() {
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const node = sectionRef.current;
    if (!node) return;
    let tracked = false;
    const observer = new IntersectionObserver((entries) => {
      if (!tracked && entries[0]?.isIntersecting) {
        tracked = true;
        trackViewReviews({ page: "home" });
      }
    }, { threshold: 0.25 });
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  return (
    <section ref={sectionRef} className="section review-section" id="reviews">
      <div className="wrap review-grid">
        <div className="review-intro">
          <div className="eyebrow">06 / WORDS FROM THE STAY</div>
          <h2 className="display">A memory<br /><em>worth keeping.</em></h2>
          <p>Public reviews are displayed only after admin moderation. No guest testimonials or aggregate rating are invented in this preview.</p>
          <Link href="/admin/reviews" className="text-link review-moderation-link">
            OPEN REVIEW MODERATION <ArrowUpRight size={14} />
          </Link>
        </div>
        <article className="review-feature approved-review-empty">
          <div className="approved-review-kicker"><ShieldCheck size={16} aria-hidden="true" /> APPROVED GUEST FEEDBACK</div>
          <div className="approved-review-mark" aria-hidden="true">“</div>
          <blockquote>
            Thoughtful feedback belongs in the spotlight — after it has been reviewed, approved and published.
          </blockquote>
          <p>Live review cards will show guest name, rating, comment and date. The room detail page also has its own review form.</p>
          <div className="approved-review-footer">
            <span className="meta">MODERATED / GUEST-LED</span>
            <span aria-hidden="true" className="approved-review-stars">✳ ✳ ✳</span>
          </div>
        </article>
      </div>
    </section>
  );
}
