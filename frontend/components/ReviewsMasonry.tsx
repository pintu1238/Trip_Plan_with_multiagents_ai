"use client";

import { useMemo, useState } from "react";
import Reveal from "@/components/Reveal";
import TripIcon from "@/components/TripIcon";
import { REVIEWS, type Review } from "@/lib/reviews-data";

const INITIAL_COUNT = 8;
const LOAD_STEP = 4;

function initials(name: string): string {
  return name
    .split(/\s+/)
    .map((p) => p[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

function StarRow({ count }: { count: number }) {
  return (
    <div className="review-stars" aria-label={`${count} out of 5 stars`}>
      {Array.from({ length: 5 }).map((_, i) => (
        <span key={i} className={i < count ? "review-star review-star--on" : "review-star"}>
          <TripIcon name={i < count ? "star-solid" : "star"} size={15} />
        </span>
      ))}
    </div>
  );
}

function ReviewCard({ review }: { review: Review }) {
  return (
    <article className="review-card">
      <header className="review-card-head">
        <div className="review-avatar" aria-hidden>
          {initials(review.name)}
        </div>
        <div>
          <h3 className="review-name">{review.name}</h3>
          <p className="review-role">{review.role}</p>
        </div>
      </header>
      <StarRow count={review.rating} />
      <p className="review-text">{review.text}</p>
    </article>
  );
}

export default function ReviewsMasonry() {
  const [visibleCount, setVisibleCount] = useState(INITIAL_COUNT);

  const visibleReviews = useMemo(() => REVIEWS.slice(0, visibleCount), [visibleCount]);
  const hasMore = visibleCount < REVIEWS.length;
  const allShown = !hasMore;

  const loadMore = () => {
    setVisibleCount((c) => Math.min(c + LOAD_STEP, REVIEWS.length));
  };

  return (
    <section className="landing-section reviews-section" aria-labelledby="reviews-heading">
      <Reveal>
        <h2 id="reviews-heading" className="section-title reviews-title">
          What travelers are raving about
        </h2>
        <p className="section-sub reviews-sub">
          Thousands of trips planned with TripMate AI — from quick guest tries to saved dashboards.
        </p>
      </Reveal>

      <div className={`reviews-masonry-wrap${hasMore ? " reviews-masonry-wrap--fade" : ""}`}>
        <p className="reviews-columns-hint">
          {allShown
            ? `Showing all ${REVIEWS.length} reviews`
            : `Showing ${visibleReviews.length} of ${REVIEWS.length} reviews`}
        </p>
        <div className="reviews-masonry">
          {visibleReviews.map((review, i) => (
            <Reveal key={review.id} delay={(i % 4) * 60} className="reviews-masonry-item">
              <ReviewCard review={review} />
            </Reveal>
          ))}
        </div>
      </div>

      <div className="reviews-actions">
        {hasMore ? (
          <button type="button" className="reviews-load-more" onClick={loadMore}>
            Load more reviews
          </button>
        ) : (
          <p className="reviews-all-loaded">You&apos;ve seen all reviews — thank you!</p>
        )}
      </div>
    </section>
  );
}