"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type MouseEvent as ReactMouseEvent, type TouchEvent as ReactTouchEvent } from "react";
import type { PublicCategory } from "@/lib/store";

const GAP = 12;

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

// One right-to-left auto-slide at every width — the exact same forward-
// only-loop mechanics as HeroBanner (see components/hero-banner.tsx): a
// transform transition steps the strip left by one tile every few seconds,
// a clone of the list is appended so the strip can keep sliding the same
// direction past the real end instead of reversing back, and once that
// clone's tile is fully in view the index snaps back to the real start
// with the transition briefly switched off (same pixels, so the snap is
// invisible). Click-and-drag with the mouse overrides it the same way,
// snapping to the nearest tile on release. Tiles are 3-up on phones (sized
// by percentage) and a fixed 150px from `lg` up — the step distance is
// measured live off the DOM rather than hardcoded, so it tracks whichever
// width is actually rendering.
export function CategoryScrollRow({ categories }: { categories: PublicCategory[] }) {
  const [index, setIndex] = useState(0);
  const [instant, setInstant] = useState(false);
  const [dragPx, setDragPx] = useState(0);
  const [step, setStep] = useState(0);
  const trackRef = useRef<HTMLDivElement>(null);
  const draggingRef = useRef(false);
  const pausedRef = useRef(false);
  const count = categories.length;
  const loop = count > 1 ? [...categories, ...categories] : categories;

  useEffect(() => {
    function measure() {
      const first = trackRef.current?.children[0] as HTMLElement | undefined;
      if (first) setStep(first.getBoundingClientRect().width + GAP);
    }
    measure();
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, [count]);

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
    if (count <= 1 || !step) return;
    draggingRef.current = true;
    pausedRef.current = true;
    const startX = e.pageX;

    function onMouseMove(ev: MouseEvent) {
      setDragPx(startX - ev.pageX);
    }
    function onMouseUp(ev: MouseEvent) {
      draggingRef.current = false;
      pausedRef.current = false;
      const movedBy = Math.round((startX - ev.pageX) / step);
      setDragPx(0);
      if (movedBy !== 0) setIndex((i) => Math.max(0, i + movedBy));
      window.removeEventListener("mousemove", onMouseMove);
      window.removeEventListener("mouseup", onMouseUp);
    }
    window.addEventListener("mousemove", onMouseMove);
    window.addEventListener("mouseup", onMouseUp);
  }

  // Same drag-to-slide mechanics as onMouseDown above, just driven by touch
  // points instead of the mouse — phones have no mouse events at all.
  function onTouchStart(e: ReactTouchEvent) {
    if (count <= 1 || !step) return;
    draggingRef.current = true;
    pausedRef.current = true;
    const startX = e.touches[0].pageX;

    function onTouchMove(ev: TouchEvent) {
      setDragPx(startX - ev.touches[0].pageX);
    }
    function onTouchEnd(ev: TouchEvent) {
      draggingRef.current = false;
      pausedRef.current = false;
      const endX = ev.changedTouches[0].pageX;
      const movedBy = Math.round((startX - endX) / step);
      setDragPx(0);
      if (movedBy !== 0) setIndex((i) => Math.max(0, i + movedBy));
      window.removeEventListener("touchmove", onTouchMove);
      window.removeEventListener("touchend", onTouchEnd);
    }
    window.addEventListener("touchmove", onTouchMove);
    window.addEventListener("touchend", onTouchEnd);
  }

  if (count === 0) {
    return <p className="text-sm text-muted">এখনো কোনো ক্যাটাগরি যোগ করা হয়নি।</p>;
  }

  return (
    <div
      onMouseDown={onMouseDown}
      onTouchStart={onTouchStart}
      onMouseEnter={() => (pausedRef.current = true)}
      onMouseLeave={() => (pausedRef.current = false)}
      className="overflow-hidden lg:cursor-grab active:lg:cursor-grabbing"
    >
      <div
        ref={trackRef}
        className={`flex gap-3 ${instant || draggingRef.current ? "" : "transition-transform duration-500 ease-in-out"}`}
        style={{ transform: `translateX(-${index * step + dragPx}px)` }}
      >
        {loop.map((c, i) => (
          <CategoryTile key={`${c.id}-${i}`} c={c} className="w-[31%] shrink-0 lg:w-[150px]" />
        ))}
      </div>
    </div>
  );
}
