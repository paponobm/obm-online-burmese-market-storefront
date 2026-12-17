"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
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
  const [sideMenuTab, setSideMenuTab] = useState<"menu" | "categories">("menu");
  const [cartOpen, setCartOpen] = useState(false);
  // Below `lg` the search box starts collapsed to just this icon (saves
  // navbar space on phones) — tapping it reveals the same full-width input
  // row that already shows permanently from `lg` up. Only applies to the
  // `sm`..`lg` (tablet) layout below — the phone (`<sm`) layout always shows
  // the search box inline in its own sticky row, no toggle needed there.
  const [searchOpen, setSearchOpen] = useState(false);

  function openMenu() {
    setSideMenuTab("menu");
    setMenuOpen(true);
  }

  // Lets the bottom tab bar's "ক্যাটাগরি" button open this same SideMenu
  // straight to its categories tab, without threading state down through a
  // prop path — same plain window-event idiom as the cart drawer's own
  // "obm-open-cart".
  useEffect(() => {
    function onOpenCategories() {
      setSideMenuTab("categories");
      setMenuOpen(true);
    }
    window.addEventListener("obm-open-categories", onOpenCategories);
    return () => window.removeEventListener("obm-open-categories", onOpenCategories);
  }, []);

  return (
    <header className="z-40 border-b border-line bg-surface sm:sticky sm:top-0">
      {/* Phone layout (`<sm`): row 1 (menu/logo/theme) scrolls away normally;
          row 2 (search/cart) is its own sticky element so it alone stays
          pinned under the top edge once row 1 scrolls past it. */}
      <div className="flex flex-col sm:hidden">
        <div className="flex items-center gap-2 px-3 py-2.5">
          <button
            type="button"
            aria-label="মেনু"
            onClick={openMenu}
            className="grid h-8 w-8 shrink-0 place-items-center rounded-xl bg-bg text-ink"
          >
            <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round">
              <path d="M4 7h16M4 12h10M4 17h16" />
            </svg>
          </button>

          <Link href="/" className="flex min-w-0 flex-1 items-center gap-2">
            {channel.logoUrl ? (
              // eslint-disable-next-line @next/next/no-img-element -- admin-uploaded logo
              <img src={channel.logoUrl} alt={channel.name} className="h-9 w-9 shrink-0 rounded-full object-contain p-0.5" />
            ) : (
              <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-amber text-sm font-bold text-white">
                {channel.name.slice(0, 2).toUpperCase()}
              </span>
            )}
            <span className="font-display truncate text-base font-bold text-amber">{channel.name}</span>
          </Link>

          <ThemeToggle />
        </div>

        <div className="sticky top-0 z-40 flex items-center gap-2 border-t border-line bg-surface px-3 py-2.5">
          <SearchBox mobileOpen />
          <button
            type="button"
            onClick={() => setCartOpen(true)}
            className="order-4 flex shrink-0 items-center gap-1.5 rounded-full bg-amber px-3.5 py-2.5 text-sm font-semibold text-white"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M6 7h12l-1 13H7L6 7Z" />
              <path d="M9 7a3 3 0 0 1 6 0" />
            </svg>
            {count > 0 && (
              <span className="num grid h-5 min-w-5 place-items-center rounded-full bg-[#155c2b] px-1.5 text-xs font-bold text-white">
                {count}
              </span>
            )}
          </button>
        </div>
      </div>

      {/* Tablet/desktop layout (`sm` and up), unchanged */}
      <div className="mx-auto hidden max-w-7xl flex-wrap items-center gap-3 px-4 py-2.5 sm:flex xl:px-8">
        <div className="flex shrink-0 items-center gap-3 lg:flex-1">
          <button
            type="button"
            aria-label="মেনু"
            onClick={openMenu}
            className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-bg text-ink"
          >
            <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round">
              <path d="M4 7h16M4 12h10M4 17h16" />
            </svg>
          </button>

          <Link href="/" className="flex shrink-0 items-center gap-2.5">
            {channel.logoUrl ? (
              // eslint-disable-next-line @next/next/no-img-element -- admin-uploaded logo
              <img src={channel.logoUrl} alt={channel.name} className="h-10 w-10 rounded-full object-contain p-0.5" />
            ) : (
              <span className="grid h-11 w-11 place-items-center rounded-full bg-amber text-base font-bold text-white">
                {channel.name.slice(0, 2).toUpperCase()}
              </span>
            )}
            <span className="flex min-w-0 flex-col">
              <span className="font-display block truncate text-lg font-bold leading-none text-amber md:text-xl">{channel.name}</span>
              <span className="truncate text-[11px] font-medium leading-tight text-muted">দেশের সবচেয়ে বড় বার্মিজ প্ল্যাটফর্ম</span>
            </span>
          </Link>
        </div>

        <SearchBox mobileOpen={searchOpen} />

        <div className="ml-auto flex shrink-0 items-center gap-2 lg:ml-0 lg:flex-1 lg:justify-end">
          <button
            type="button"
            aria-label={searchOpen ? "সার্চ বন্ধ করুন" : "পণ্য খুঁজুন"}
            onClick={() => setSearchOpen((v) => !v)}
            className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-bg text-ink lg:hidden"
          >
            {searchOpen ? (
              <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round">
                <path d="M6 6l12 12M18 6 6 18" />
              </svg>
            ) : (
              <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
                <circle cx="11" cy="11" r="7" />
                <path d="m20 20-3.5-3.5" />
              </svg>
            )}
          </button>
          <ThemeToggle />
          <button
            type="button"
            onClick={() => setCartOpen(true)}
            className="flex items-center gap-2 rounded-full bg-amber px-4 py-2.5 text-sm font-semibold text-white"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M6 7h12l-1 13H7L6 7Z" />
              <path d="M9 7a3 3 0 0 1 6 0" />
            </svg>
            <span>কার্ট</span>
            {count > 0 && (
              <span className="num grid h-5 min-w-5 place-items-center rounded-full bg-[#155c2b] px-1.5 text-xs font-bold text-white">
                {count}
              </span>
            )}
          </button>
        </div>
      </div>

      <SideMenu open={menuOpen} onClose={() => setMenuOpen(false)} channel={channel} categories={categories} initialTab={sideMenuTab} />
      <CartDrawer open={cartOpen} onClose={() => setCartOpen(false)} />
    </header>
  );
}
