"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type MouseEvent as ReactMouseEvent } from "react";
import type { PublicCategory } from "@/lib/store";

const TILE_WIDTH = 150;
const GAP = 12;
const STEP = TILE_WIDTH + GAP;

function CategoryTile({ c, className = "" }: { c: PublicCategory; className?: string }) {
  return (
    <Link
      href={`/category/${c.slug}`}
      className={`flex flex-col overflow-hidden rounded-card border border-line bg-surface text-center transition-transform hover:-translate-y-0.5 ${className}`}
    >
      {c.imageUrl ? (
        // eslint-disable-next-line @next/next/no-img-element -- admin-uploaded, not part of the Next.js image pipeline
        <img src={c.imageUrl} alt={c.name} className="aspect-square w-full object-cover" />
      ) : (
        <span className="grid aspect-square w-full place-items-center bg-leaf-soft text-3xl font-bold text-leaf">
          {c.name.charAt(0)}
        </span>
      )}
      <span className="px-2 py-2.5 text-sm font-semibold leading-[1.3] text-ink">{c.name}</span>
    </Link>
  );
}

// Below `lg`, categories show as a plain wrapping grid (phones show only the
// first 8, as 2 rows; sm reveals all 10 across 2 rows) — nothing slides
// there. From `lg` up there's room for just one row, so instead of wrapping
// a 6-per-row grid onto a 2nd row, this becomes a one-tile-at-a-time right-
// to-left auto-slide — the exact same forward-only-loop mechanics as
// HeroBanner (see components/hero-banner.tsx): a transform transition steps
// the strip left by one tile every few seconds, a clone of the list is
// appended so the strip can keep sliding the same direction past the real
// end instead of reversing back, and once that clone's tile is fully in
// view the index snaps back to the real start with the transition briefly
// switched off (same pixels, so the snap is invisible). Click-and-drag with
// the mouse overrides it the same way, snapping to the nearest tile on
// release.
export function CategoryScrollRow({ categories }: { categories: PublicCategory[] }) {
  const [index, setIndex] = useState(0);
  const [instant, setInstant] = useState(false);
  const [dragPx, setDragPx] = useState(0);
  const draggingRef = useRef(false);
  const pausedRef = useRef(false);
  const count = categories.length;
  const loop = count > 1 ? [...categories, ...categories] : categories;

  useEffect(() => {
    if (count <= 1) return;
    const id = setInterval(() => {
      if (pausedRef.current || draggingRef.current) return;
      setIndex((i) => i + 1);
    }, 2500);
    return () => clearInterval(id);
  }, [count]);

  useEffect(() => {
    if (count > 1 && index === count) {
      const t = setTimeout(() => {
        setInstant(true);
        setIndex(0);
      }, 500);
      return () => clearTimeout(t);
    }
  }, [index, count]);

  useEffect(() => {
    if (!instant) return;
    const raf = requestAnimationFrame(() => setInstant(false));
    return () => cancelAnimationFrame(raf);
  }, [instant]);

  function onMouseDown(e: ReactMouseEvent) {
    if (count <= 1) return;
    draggingRef.current = true;
    pausedRef.current = true;
    const startX = e.pageX;

    function onMouseMove(ev: MouseEvent) {
      setDragPx(startX - ev.pageX);
    }
    function onMouseUp(ev: MouseEvent) {
      draggingRef.current = false;
      pausedRef.current = false;
      const movedBy = Math.round((startX - ev.pageX) / STEP);
      setDragPx(0);
      if (movedBy !== 0) setIndex((i) => Math.max(0, i + movedBy));
      window.removeEventListener("mousemove", onMouseMove);
      window.removeEventListener("mouseup", onMouseUp);
    }
    window.addEventListener("mousemove", onMouseMove);
    window.addEventListener("mouseup", onMouseUp);
  }

  if (count === 0) {
    return <p className="text-sm text-muted">এখনো কোনো ক্যাটাগরি যোগ করা হয়নি।</p>;
  }

  return (
    <>
      <div className="grid grid-cols-4 gap-3 sm:grid-cols-5 lg:hidden">
        {categories.map((c, i) => (
          <CategoryTile key={c.id} c={c} className={i >= 8 ? "hidden sm:flex" : ""} />
        ))}
      </div>
      <div
        onMouseDown={onMouseDown}
        onMouseEnter={() => (pausedRef.current = true)}
        onMouseLeave={() => (pausedRef.current = false)}
        className="hidden overflow-hidden lg:block lg:cursor-grab active:lg:cursor-grabbing"
      >
        <div
          className={`flex gap-3 ${instant || draggingRef.current ? "" : "transition-transform duration-500 ease-in-out"}`}
          style={{ transform: `translateX(-${index * STEP + dragPx}px)` }}
        >
          {loop.map((c, i) => (
            <CategoryTile key={`${c.id}-${i}`} c={c} className="w-[150px] shrink-0" />
          ))}
        </div>
      </div>
    </>
  );
}
