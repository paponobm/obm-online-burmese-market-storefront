"use client";

import { useEffect, useState } from "react";
import { ProductArt } from "./product-art";
import { MiniAddToCart } from "./mini-add-to-cart";
import { ProductLink } from "./product-link";
import { getProduct, formatTaka, type PublicProduct } from "@/lib/store";
import { getRecentlyViewedSlugs } from "@/lib/recently-viewed";
import { Spinner } from "./spinner";
import { ScrollRow } from "./scroll-row";

// Image on the left, name/price/buy-control on the right — this section's
// own card design, deliberately separate from ProductCard (which stays
// untouched for Flash Deal and the homepage grids).
function RecentlyViewedCard({ product, list }: { product: PublicProduct; list?: PublicProduct[] }) {
  return (
    <div className="flex h-full w-full items-center gap-3 overflow-hidden rounded-card border border-line bg-surface p-2.5">
      <ProductLink product={product} list={list} className="relative block h-20 w-20 shrink-0 overflow-hidden rounded-lg bg-leaf-soft">
        <ProductArt name={product.name} categoryName={product.category?.name ?? null} thumbnailUrl={product.thumbnailUrl} />
      </ProductLink>
      <div className="flex min-w-0 flex-1 flex-col gap-1">
        <ProductLink product={product} list={list} className="line-clamp-2 text-left text-sm font-semibold leading-snug text-ink">
          {product.name}
        </ProductLink>

        <div className="flex items-baseline gap-2">
          {product.hasVariants ? (
            <b className="font-display text-base font-bold text-amber">
              {formatTaka(product.minPrice ?? product.price)}
              {product.maxPrice !== undefined && product.maxPrice !== product.minPrice
                ? `–${formatTaka(product.maxPrice)}`
                : ""}
            </b>
          ) : (
            <>
              <b className="font-display text-base font-bold text-amber">{formatTaka(product.price)}</b>
              {product.compareAtPrice && product.compareAtPrice > product.price && (
                <s className="font-sans text-xs text-muted">{formatTaka(product.compareAtPrice)}</s>
              )}
            </>
          )}
        </div>

        <MiniAddToCart product={product} list={list} />
      </div>
    </div>
  );
}

// "সম্প্রতি দেখেছেন" — this viewer's own browsing history (localStorage),
// re-fetched live by slug so a product that's gone unpublished since being
// viewed silently drops. Entirely client-side: the history only exists in
// this browser, so there's nothing for the server to render.
export function RecentlyViewed() {
  const [items, setItems] = useState<PublicProduct[] | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const slugs = getRecentlyViewedSlugs(10);
    if (slugs.length === 0) {
      setItems([]);
      return;
    }
    setLoading(true);
    let cancelled = false;
    Promise.all(slugs.map((slug) => getProduct(slug).catch(() => null))).then((results) => {
      if (!cancelled) {
        setItems(results.filter((p): p is NonNullable<typeof p> => p !== null));
        setLoading(false);
      }
    });
    return () => {
      cancelled = true;
    };
  }, []);

  if (loading) {
    return (
      <section className="mt-5">
        <h2 className="mb-3 text-2xl font-bold text-ink">
          সম্প্রতি <span className="text-amber">দেখেছেন</span>
        </h2>
        <div className="flex justify-center py-6">
          <Spinner />
        </div>
      </section>
    );
  }

  if (!items || items.length === 0) return null;

  return (
    <section className="mt-5">
      <h2 className="mb-3 text-2xl font-bold text-ink">
        সম্প্রতি <span className="text-amber">দেখেছেন</span>
      </h2>
      <ScrollRow bar>
        {items.map((p) => (
          <div key={p.productId} className="w-[260px] shrink-0 sm:w-[300px]">
            <RecentlyViewedCard product={p} list={items ?? undefined} />
          </div>
        ))}
      </ScrollRow>
    </section>
  );
}
