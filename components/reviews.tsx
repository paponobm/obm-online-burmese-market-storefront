"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import type { Review } from "@/lib/store";

// A handful of distinct avatar colors, picked deterministically from the
// customer's name so the same person always gets the same color without
// storing one.
const AVATAR_COLORS = ["bg-leaf", "bg-amber", "bg-[#2F7FB8]", "bg-[#C2457A]", "bg-[#7A4FB5]"];
function avatarColor(name: string): string {
  let hash = 0;
  for (let i = 0; i < name.length; i++) hash = (hash * 31 + name.charCodeAt(i)) % AVATAR_COLORS.length;
  return AVATAR_COLORS[hash];
}

function ReviewCard({ review }: { review: Review }) {
  return (
    <div
      data-review-card
      className="flex w-[260px] shrink-0 flex-col gap-2 rounded-card border-2 border-leaf bg-surface p-4 transition-transform duration-300 ease-out will-change-transform"
    >
      <div className="flex items-center gap-2">
        <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-sm font-bold text-white ${avatarColor(review.customerName)}`}>
          {review.customerName.charAt(0)}
        </span>
        <span className="min-w-0 flex-1">
          <b className="block truncate text-sm text-ink">{review.customerName}</b>
          {review.location && <span className="block truncate text-xs text-muted">{review.location}</span>}
        </span>
      </div>
      <span className="text-amber" aria-label={`${review.rating} out of 5 stars`}>
        {"★".repeat(review.rating)}
        <span className="text-line">{"★".repeat(5 - review.rating)}</span>
      </span>
      <p className="line-clamp-4 flex-1 text-sm text-muted">{review.text}</p>
      {review.product && (
        <Link href={`/product/${review.product.slug}`} className="text-xs font-semibold text-leaf-deep">
          {review.product.name} →
        </Link>
      )}
    </div>
  );
}

// "কাস্টমারদের অভিজ্ঞতা" — admin-entered testimonials (Settings → Review).
// Empty means the section doesn't render — no fabricated sample reviews are
// ever shipped.
//
// The row auto-scrolls right-to-left on a loop (pausing while the visitor's
// pointer is over it, or while they're dragging it themselves), and
// whichever card is nearest the row's own center is scaled up, shrinking
// back down as it drifts away from center.
export function Reviews({ reviews }: { reviews: Review[] }) {
  const trackRef = useRef<HTMLDivElement>(null);
  const pausedRef = useRef(false);

  // Reviews are duplicated once so the auto-scroll can loop seamlessly.
  const looped = reviews.length > 1 ? [...reviews, ...reviews] : reviews;

  useEffect(() => {
    const track = trackRef.current;
    if (!track || reviews.length <= 1) return;

    function applyCenterScale() {
      if (!track) return;
      const trackRect = track.getBoundingClientRect();
      const center = trackRect.left + trackRect.width / 2;
      const cards = track.querySelectorAll<HTMLElement>("[data-review-card]");
      cards.forEach((card) => {
        const r = card.getBoundingClientRect();
        const cardCenter = r.left + r.width / 2;
        const distance = Math.abs(cardCenter - center);
        const falloff = Math.min(1, distance / (r.width * 1.5));
        const scale = 1 + 0.12 * (1 - falloff);
        card.style.transform = `scale(${scale})`;
      });
    }

    let raf = 0;
    function onScroll() {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(applyCenterScale);
    }
    track.addEventListener("scroll", onScroll, { passive: true });
    applyCenterScale();

    const SLIDE_MS = 1400;
    function easeInOutQuad(t: number) {
      return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
    }
    let slideRaf = 0;
    function slideBy(delta: number) {
      if (!track) return;
      const from = track.scrollLeft;
      const start = performance.now();
      function tick(now: number) {
        if (!track) return;
        const t = Math.min(1, (now - start) / SLIDE_MS);
        track.scrollLeft = from + delta * easeInOutQuad(t);
        if (t < 1) slideRaf = requestAnimationFrame(tick);
      }
      slideRaf = requestAnimationFrame(tick);
    }

    let stepsTaken = 0;
    const timer = window.setInterval(() => {
      if (!track || pausedRef.current) return;
      const cards = track.querySelectorAll<HTMLElement>("[data-review-card]");
      const first = cards[0];
      const second = cards[1];
      const cardStep = first && second ? second.offsetLeft - first.offsetLeft : 0;
      if (!cardStep) return;
      stepsTaken += 1;
      slideBy(cardStep);
      if (stepsTaken >= reviews.length) {
        stepsTaken = 0;
        window.setTimeout(() => {
          if (track) track.scrollLeft -= track.scrollWidth / 2;
        }, SLIDE_MS + 50);
      }
    }, 5000);

    function pause() {
      pausedRef.current = true;
    }
    function resume() {
      pausedRef.current = false;
    }
    track.addEventListener("pointerenter", pause);
    track.addEventListener("pointerleave", resume);
    track.addEventListener("pointerdown", pause);
    track.addEventListener("pointerup", resume);
    track.addEventListener("touchstart", pause, { passive: true });
    track.addEventListener("touchend", resume);

    return () => {
      track.removeEventListener("scroll", onScroll);
      track.removeEventListener("pointerenter", pause);
      track.removeEventListener("pointerleave", resume);
      track.removeEventListener("pointerdown", pause);
      track.removeEventListener("pointerup", resume);
      track.removeEventListener("touchstart", pause);
      track.removeEventListener("touchend", resume);
      cancelAnimationFrame(raf);
      cancelAnimationFrame(slideRaf);
      window.clearInterval(timer);
    };
  }, [reviews.length]);

  if (reviews.length === 0) return null;

  return (
    <section id="customer-reviews" className="mt-5">
      <h2 className="mb-3 text-2xl font-bold text-ink">
        কাস্টমারদের <span className="text-amber">অভিজ্ঞতা</span>
      </h2>
      <div ref={trackRef} className="scrollbar-none flex gap-3 overflow-x-auto px-6 pb-3 pt-2">
        {looped.map((r, i) => (
          <ReviewCard key={i} review={r} />
        ))}
      </div>
    </section>
  );
}
