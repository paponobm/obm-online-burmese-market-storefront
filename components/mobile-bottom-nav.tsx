"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCart } from "@/lib/cart";
import { toWhatsappNumber } from "./whatsapp-widget";

const itemClass = "flex flex-1 flex-col items-center justify-center gap-0.5 py-2 text-[11px] font-medium text-muted";

// Phone-only (`sm:hidden`) persistent tab bar — Home/Cart/Categories/Call Us,
// same shell-nav pattern as the reference design: Cart reuses the header's
// own CartDrawer via the existing "obm-open-cart" window event, Categories
// opens the SideMenu straight to its categories tab via "obm-open-categories"
// (see header.tsx), rather than rebuilding either list here.
export function MobileBottomNav({ customerCarePhone }: { customerCarePhone: string | null }) {
  const { count } = useCart();
  const pathname = usePathname();

  return (
    <nav className="fixed inset-x-0 bottom-0 z-40 flex border-t border-line bg-surface pb-[env(safe-area-inset-bottom)] sm:hidden">
      <Link href="/" className={`${itemClass} ${pathname === "/" ? "text-amber" : ""}`}>
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M4 10.5 12 4l8 6.5V20a1 1 0 0 1-1 1h-4v-6H9v6H5a1 1 0 0 1-1-1Z" />
        </svg>
        হোম
      </Link>

      <button type="button" onClick={() => window.dispatchEvent(new Event("obm-open-cart"))} className={itemClass}>
        <span className="relative">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M6 7h12l-1 13H7L6 7Z" />
            <path d="M9 7a3 3 0 0 1 6 0" />
          </svg>
          {count > 0 && (
            <span className="num absolute -right-2 -top-1.5 grid h-4 min-w-4 place-items-center rounded-full bg-[#155c2b] px-1 text-[9px] font-bold text-white">
              {count}
            </span>
          )}
        </span>
        কার্ট
      </button>

      <button type="button" onClick={() => window.dispatchEvent(new Event("obm-open-categories"))} className={itemClass}>
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <rect x="4" y="4" width="7" height="7" rx="1.5" />
          <rect x="13" y="4" width="7" height="7" rx="1.5" />
          <rect x="4" y="13" width="7" height="7" rx="1.5" />
          <rect x="13" y="13" width="7" height="7" rx="1.5" />
        </svg>
        ক্যাটাগরি
      </button>

      {customerCarePhone ? (
        <a href={`https://wa.me/${toWhatsappNumber(customerCarePhone)}`} target="_blank" rel="noopener noreferrer" className={itemClass}>
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M4 20l1.3-3.8A8 8 0 1 1 8 19z" />
          </svg>
          কল করুন
        </a>
      ) : (
        <span className={`${itemClass} opacity-40`}>
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M4 20l1.3-3.8A8 8 0 1 1 8 19z" />
          </svg>
          কল করুন
        </span>
      )}
    </nav>
  );
}
