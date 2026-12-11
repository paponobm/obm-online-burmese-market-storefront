"use client";

import Link from "next/link";
import type { ChannelConfig, PublicCategory } from "@/lib/store";

function CategoryIcon({ category }: { category: PublicCategory }) {
  if (category.imageUrl) {
    // eslint-disable-next-line @next/next/no-img-element -- admin-uploaded category image
    return <img src={category.imageUrl} alt="" className="h-9 w-9 rounded-xl object-cover" />;
  }
  return (
    <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-leaf-soft text-sm font-bold text-leaf">
      {category.name.charAt(0)}
    </span>
  );
}

// Hamburger → this slide-over, same "navbar → drawer" pattern as Relief
// Care's own SideMenu — trimmed to just categories for now, since the quiz/
// flash-deal/combo/health-tips/policy pages those quick-links point to on
// Relief Care don't exist yet for this channel. Grows back in as each of
// those gets built for Online Burmese Market.
export function SideMenu({
  open,
  onClose,
  channel,
  categories,
}: {
  open: boolean;
  onClose: () => void;
  channel: ChannelConfig;
  categories: PublicCategory[];
}) {
  return (
    <>
      <div
        onClick={onClose}
        aria-hidden
        className={`fixed inset-0 z-[70] bg-black/50 transition-opacity ${open ? "opacity-100" : "pointer-events-none opacity-0"}`}
      />
      <aside
        aria-label="মেনু"
        className={`fixed left-0 top-0 z-[80] flex h-full w-[min(340px,88%)] flex-col bg-surface shadow-2xl transition-transform duration-300 ease-out ${open ? "translate-x-0" : "-translate-x-full"}`}
      >
        <div className="flex items-center gap-2.5 bg-amber px-3.5 py-3.5 text-white">
          {channel.logoUrl ? (
            // eslint-disable-next-line @next/next/no-img-element -- admin-uploaded logo
            <img src={channel.logoUrl} alt={channel.name} className="h-11 w-11 shrink-0 rounded-full bg-white object-contain p-0.5" />
          ) : (
            <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-white text-base font-bold text-amber">
              {channel.name.slice(0, 2).toUpperCase()}
            </span>
          )}
          <span className="min-w-0 flex-1">
            <b className="font-display block truncate text-lg leading-tight text-white">{channel.name}</b>
          </span>
          <button
            type="button"
            onClick={onClose}
            aria-label="মেনু বন্ধ করুন"
            className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-white/15 text-lg"
          >
            ×
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-3.5 py-3.5">
          <h4 className="mb-1 text-xs font-semibold tracking-wide text-muted">ক্যাটাগরি</h4>
          {categories.length === 0 ? (
            <p className="py-4 text-center text-sm text-muted">এখনো কোনো ক্যাটাগরি যোগ করা হয়নি।</p>
          ) : (
            <div className="flex flex-col">
              {categories.map((c) => (
                <Link
                  key={c.id}
                  href={`/category/${c.slug}`}
                  onClick={onClose}
                  className="flex items-center gap-3 border-b border-line py-2.5 last:border-b-0"
                >
                  <CategoryIcon category={c} />
                  <span className="min-w-0 flex-1 text-sm font-semibold leading-tight text-ink">{c.name}</span>
                  <span className="text-muted">›</span>
                </Link>
              ))}
            </div>
          )}
        </div>
      </aside>
    </>
  );
}
