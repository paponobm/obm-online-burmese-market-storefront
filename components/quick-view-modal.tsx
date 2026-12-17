"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { MiniAddToCart } from "./mini-add-to-cart";
import { formatTaka, type PublicProduct } from "@/lib/store";

// Mounted once (see layout.tsx) — listens for ProductLink's event instead of
// taking the product as a prop, so any product card anywhere in the tree
// can open it without threading state through every page in between. Same
// product object the card already had (list endpoints already return
// everything this needs — price, stock), so opening this never costs an
// extra fetch.
export function QuickViewModal() {
  const [product, setProduct] = useState<PublicProduct | null>(null);
  // The list ProductLink was given (its own grid/strip), so the ‹ › arrows
  // below can step through the same products the customer was already
  // browsing — null whenever the trigger that opened this didn't pass one
  // (or only had one item), which just hides the arrows.
  const [list, setList] = useState<PublicProduct[] | null>(null);
  // Which variant is currently picked — reset below whenever `product`
  // changes (a fresh open, or stepping ‹ › to a sibling product), defaulting
  // to the admin's isDefault pick (else the first one) same as the full
  // product page's own AddToCart.
  const [variantId, setVariantId] = useState<string | undefined>(undefined);
  useEffect(() => {
    const vs = product?.hasVariants ? product.variants ?? [] : [];
    setVariantId(vs.find((v) => v.isDefault)?.id ?? vs[0]?.id);
  }, [product]);
  // Tracks whether this open modal has pushed its own history entry, so the
  // phone's hardware/gesture back button closes the modal instead of
  // leaving the page underneath it.
  const pushedHistoryRef = useRef(false);

  useEffect(() => {
    function onQuickView(e: Event) {
      const { product: p, list: l } = (e as CustomEvent<{ product: PublicProduct; list?: PublicProduct[] }>).detail;
      setProduct(p);
      setList(l && l.length > 1 ? l : null);
      if (!pushedHistoryRef.current) {
        window.history.pushState({ quickView: true }, "");
        pushedHistoryRef.current = true;
      }
    }
    window.addEventListener("obm-quick-view", onQuickView);
    return () => window.removeEventListener("obm-quick-view", onQuickView);
  }, []);

  // The actual back-button/gesture handler — closes the modal instead of
  // letting the browser leave the page it's layered on top of.
  useEffect(() => {
    function onPopState() {
      if (!pushedHistoryRef.current) return;
      pushedHistoryRef.current = false;
      setProduct(null);
      setList(null);
    }
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, []);

  // Background stays scrollable behind the drawer elsewhere on this site,
  // but a centered preview reads better pinned in place while it's open.
  useEffect(() => {
    if (!product) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [product]);

  // ← / → step through the same list the ‹ › buttons below do — same
  // sibling-product list, just from the keyboard.
  useEffect(() => {
    if (!product || !list) return;
    function onKeyDown(e: KeyboardEvent) {
      const idx = list!.findIndex((p) => p.productId === product!.productId);
      if (e.key === "ArrowLeft" && idx > 0) goTo(idx - 1);
      else if (e.key === "ArrowRight" && idx > -1 && idx < list!.length - 1) goTo(idx + 1);
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- goTo is stable across renders of this effect's own closure
  }, [product, list]);

  if (!product) return null;

  function close() {
    if (pushedHistoryRef.current) {
      pushedHistoryRef.current = false;
      window.history.back();
    }
    setProduct(null);
    setList(null);
  }

  // Used when a click is about to navigate to a brand-new URL ("বিস্তারিত
  // দেখুন") instead of just dismissing the modal — calling history.back()
  // here would race with that navigation's own history push, which was
  // silently sending the browser back to whatever page was open before the
  // modal instead of forward to the clicked link.
  function closeForNavigation() {
    pushedHistoryRef.current = false;
    setProduct(null);
    setList(null);
  }

  const index = list ? list.findIndex((p) => p.productId === product.productId) : -1;
  const showPrev = list !== null && index > 0;
  const showNext = list !== null && index > -1 && index < list.length - 1;

  function goTo(nextIndex: number) {
    if (!list) return;
    const next = list[nextIndex];
    if (!next) return;
    setProduct(next);
  }

  const variants = product.hasVariants ? product.variants ?? [] : [];
  const selected = variants.find((v) => v.id === variantId) ?? null;
  const price = selected?.price ?? product.price;
  const compareAtPrice = selected ? selected.compareAtPrice : product.compareAtPrice;
  const discount = compareAtPrice && compareAtPrice > price ? Math.round(((compareAtPrice - price) / compareAtPrice) * 100) : 0;

  return (
    <div
      onClick={close}
      aria-hidden
      className="fixed inset-0 z-[95] flex items-end justify-center bg-black/50 sm:items-center sm:p-4"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-label={product.name}
        className="relative max-h-[94vh] w-full max-w-md overflow-y-auto rounded-t-card bg-surface p-5 sm:max-w-3xl sm:rounded-card sm:p-8"
      >
        <button
          type="button"
          onClick={close}
          aria-label="বন্ধ করুন"
          className="absolute right-3 top-3 z-10 grid h-8 w-8 place-items-center rounded-full bg-bg text-lg text-ink"
        >
          ×
        </button>

        <div className="sm:flex sm:gap-6">
          <div className="relative mb-3 sm:mb-0 sm:w-80 sm:flex-shrink-0">
            <div className="relative mx-auto aspect-square w-full max-w-[220px] overflow-hidden rounded-xl bg-amber/10 sm:mx-0 sm:max-w-none">
              {product.thumbnailUrl ? (
                // eslint-disable-next-line @next/next/no-img-element -- admin-uploaded product image
                <img src={product.thumbnailUrl} alt={product.name} className="absolute inset-0 h-full w-full object-cover" />
              ) : (
                <div className="flex h-full items-center justify-center text-4xl font-bold text-amber">
                  {product.name.charAt(0)}
                </div>
              )}
            </div>
            {showPrev && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  goTo(index - 1);
                }}
                aria-label="আগের পণ্য"
                className="absolute bottom-3 left-0 z-10 grid h-9 w-9 place-items-center rounded-full bg-amber text-xl text-white shadow-lg sm:fixed sm:bottom-auto sm:left-4 sm:top-1/2 sm:z-[96] sm:h-10 sm:w-10 sm:-translate-y-1/2"
              >
                ‹
              </button>
            )}
            {showNext && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  goTo(index + 1);
                }}
                aria-label="পরের পণ্য"
                className="absolute bottom-3 right-0 z-10 grid h-9 w-9 place-items-center rounded-full bg-amber text-xl text-white shadow-lg sm:fixed sm:bottom-auto sm:right-4 sm:top-1/2 sm:z-[96] sm:h-10 sm:w-10 sm:-translate-y-1/2"
              >
                ›
              </button>
            )}
          </div>

          <div className="flex flex-col gap-3 sm:flex-1">
            {product.category && (
              <span className="w-fit rounded-md bg-amber/10 px-2 py-0.5 text-sm font-semibold text-amber">
                {product.category.name}
              </span>
            )}

            <h2 className="text-xl font-bold leading-tight text-ink">{product.name}</h2>

            <div className="flex items-baseline gap-2">
              <b className="text-xl text-amber">{formatTaka(price)}</b>
              {discount > 0 && (
                <>
                  <s className="text-sm text-muted">{formatTaka(compareAtPrice!)}</s>
                  <span className="rounded-md bg-amber/10 px-2 py-0.5 text-xs font-semibold text-amber">
                    {discount}% ছাড়
                  </span>
                </>
              )}
            </div>

            {variants.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {variants.map((v) => (
                  <button
                    key={v.id}
                    type="button"
                    onClick={() => setVariantId(v.id)}
                    className={`rounded-lg border px-3.5 py-2 text-sm font-semibold ${
                      v.id === variantId ? "border-amber bg-amber text-white" : "border-line text-ink"
                    }`}
                  >
                    {v.label ?? "ভ্যারিয়েন্ট"}
                  </button>
                ))}
              </div>
            )}

            {product.description && <p className="line-clamp-3 text-sm text-muted">{product.description}</p>}

            <MiniAddToCart product={product} variant={selected} />

            <Link
              href={`/product/${product.slug}`}
              onClick={closeForNavigation}
              className="block w-full rounded-xl border border-line py-2.5 text-center text-sm font-semibold text-ink"
            >
              বিস্তারিত দেখুন
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
