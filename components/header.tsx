"use client";

import Link from "next/link";
import { useCart } from "@/lib/cart";
import { STORE_NAME } from "@/lib/store";

export function Header() {
  const { count } = useCart();
  return (
    <header className="bg-white">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4">
        <Link href="/" className="flex items-center gap-3">
          <span className="flex h-12 w-12 items-center justify-center rounded-full bg-[#f15a24] text-lg font-bold text-white">
            OB
          </span>
          <span className="text-lg font-bold text-gray-900">{STORE_NAME}</span>
        </Link>
        <Link href="/checkout" className="relative flex items-center gap-2 text-sm font-semibold text-gray-800">
          🛒 Cart
          {count > 0 && (
            <span className="rounded-full bg-[#f15a24] px-2 py-0.5 text-xs text-white">{count}</span>
          )}
        </Link>
      </div>
      <div className="bg-[#f15a24]">
        <nav className="mx-auto flex max-w-6xl items-center gap-6 px-4 py-3 text-sm font-semibold text-white">
          <Link href="/">Home</Link>
          <Link href="/checkout">Checkout</Link>
        </nav>
      </div>
    </header>
  );
}
