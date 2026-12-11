"use client";

import Link from "next/link";
import { useState } from "react";
import { useCart } from "@/lib/cart";
import type { ChannelConfig, PublicCategory } from "@/lib/store";
import { ThemeToggle } from "./theme-toggle";
import { SideMenu } from "./side-menu";
import { CartDrawer } from "./cart-drawer";
import { SearchBox } from "./search-box";

// Same structure/behavior as Relief Care's Header — hamburger → SideMenu,
// logo centrally managed (channel.logoUrl, set in the admin's Channel
// settings, not hardcoded here), cart button → CartDrawer, search box →
// /products?search=. The top quick-link nav (quiz etc.) is still left out
// since those pages don't exist yet for this channel.
export function Header({ channel, categories }: { channel: ChannelConfig; categories: PublicCategory[] }) {
  const { count } = useCart();
  const [menuOpen, setMenuOpen] = useState(false);
  const [cartOpen, setCartOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-surface">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-2 px-3 py-2.5 sm:gap-3 sm:px-4 xl:px-8">
        <div className="flex shrink-0 items-center gap-2 sm:gap-3 lg:flex-1">
          <button
            type="button"
            aria-label="মেনু"
            onClick={() => setMenuOpen(true)}
            className="grid h-8 w-8 shrink-0 place-items-center rounded-xl bg-bg text-ink sm:h-9 sm:w-9"
          >
            <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round">
              <path d="M4 7h16M4 12h10M4 17h16" />
            </svg>
          </button>

          <Link href="/" className="flex shrink-0 items-center gap-2 sm:gap-2.5">
            {channel.logoUrl ? (
              // eslint-disable-next-line @next/next/no-img-element -- admin-uploaded logo
              <img src={channel.logoUrl} alt={channel.name} className="h-10 w-10 rounded-full object-contain p-0.5" />
            ) : (
              <span className="grid h-11 w-11 place-items-center rounded-full bg-amber text-base font-bold text-white">
                {channel.name.slice(0, 2).toUpperCase()}
              </span>
            )}
            <span className="flex min-w-0 flex-col">
              <span className="font-display block text-sm font-bold leading-tight text-amber sm:truncate sm:text-lg sm:leading-none md:text-xl">
                {channel.name}
              </span>
              <span className="hidden truncate text-[11px] font-medium leading-tight text-muted sm:block">
                দেশের সবচেয়ে বড় বার্মিজ প্ল্যাটফর্ম
              </span>
            </span>
          </Link>
        </div>

        <SearchBox />

        <div className="ml-auto flex shrink-0 items-center gap-2 lg:ml-0 lg:flex-1 lg:justify-end">
          <ThemeToggle />
          <button
            type="button"
            onClick={() => setCartOpen(true)}
            className="flex items-center gap-2 rounded-full bg-amber px-3 py-2.5 text-sm font-semibold text-white min-[400px]:px-4"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M6 7h12l-1 13H7L6 7Z" />
              <path d="M9 7a3 3 0 0 1 6 0" />
            </svg>
            <span className="hidden min-[400px]:inline">কার্ট</span>
            {count > 0 && (
              <span className="num grid h-5 min-w-5 place-items-center rounded-full bg-leaf-deep px-1.5 text-xs font-bold text-[var(--cta-text)]">
                {count}
              </span>
            )}
          </button>
        </div>
      </div>

      <SideMenu open={menuOpen} onClose={() => setMenuOpen(false)} channel={channel} categories={categories} />
      <CartDrawer open={cartOpen} onClose={() => setCartOpen(false)} />
    </header>
  );
}
