"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

// A plain submit-to-results search box — not Relief Care's live-dropdown
// SearchBox (that one also matches against the symptom quiz, which this
// channel doesn't have yet). Same destination pattern though: /products?search=.
export function SearchBox({ mobileOpen = true }: { mobileOpen?: boolean }) {
  const router = useRouter();
  const [q, setQ] = useState("");

  function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = q.trim();
    router.push(trimmed ? `/products?search=${encodeURIComponent(trimmed)}` : "/products");
  }

  return (
    <form
      onSubmit={onSubmit}
      // Below `lg` this only renders when the header's search icon has
      // toggled it open; `lg:flex` always wins from `lg` up regardless (the
      // permanent inline search bar, unchanged from before this toggle existed).
      className={`${mobileOpen ? "flex" : "hidden"} order-3 min-w-0 basis-full lg:flex lg:order-none lg:basis-auto lg:w-full lg:max-w-md`}
    >
      <div className="relative">
        <svg
          width="18"
          height="18"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.2"
          className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-muted"
        >
          <circle cx="11" cy="11" r="7" />
          <path d="m20 20-3.5-3.5" />
        </svg>
        <input
          type="search"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="পণ্য খুঁজুন"
          className="w-full rounded-full border border-line bg-bg py-2.5 pl-10 pr-4 text-sm text-ink outline-none focus:border-amber"
        />
      </div>
    </form>
  );
}
