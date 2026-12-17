import type { PublicProduct } from "@/lib/store";
import { formatTaka } from "@/lib/store";
import { MiniAddToCart } from "./mini-add-to-cart";
import { ProductLink } from "./product-link";

export function ProductCard({ product, list }: { product: PublicProduct; list?: PublicProduct[] }) {
  const discount =
    product.compareAtPrice && product.compareAtPrice > product.price
      ? Math.round(((product.compareAtPrice - product.price) / product.compareAtPrice) * 100)
      : null;
  return (
    <div className="flex h-full w-full flex-col overflow-hidden rounded-card border border-line bg-surface">
      <ProductLink product={product} list={list} className="relative block aspect-square w-full bg-amber/10">
        {discount !== null && (
          <span className="absolute left-2 top-2 z-10 rounded-md bg-danger px-1.5 py-0.5 text-xs font-bold text-white">
            -{discount}%
          </span>
        )}
        {product.thumbnailUrl ? (
          // eslint-disable-next-line @next/next/no-img-element -- admin-uploaded product image
          <img src={product.thumbnailUrl} alt={product.name} className="absolute inset-0 h-full w-full object-cover" />
        ) : (
          <div className="flex h-full items-center justify-center text-4xl font-bold text-amber">
            {product.name.charAt(0)}
          </div>
        )}
      </ProductLink>
      <div className="flex flex-1 flex-col gap-1.5 p-3">
        <ProductLink
          product={product}
          list={list}
          className="line-clamp-2 min-h-[2.5rem] text-left text-sm font-medium leading-snug text-ink"
        >
          {product.name}
        </ProductLink>
        <div className="flex items-baseline gap-2">
          {product.hasVariants ? (
            <span className="text-lg font-bold text-amber">
              {formatTaka(product.minPrice ?? product.price)}
              {product.maxPrice !== undefined && product.maxPrice !== product.minPrice
                ? `–${formatTaka(product.maxPrice)}`
                : ""}
            </span>
          ) : (
            <>
              <span className="text-lg font-bold text-amber">{formatTaka(product.price)}</span>
              {product.compareAtPrice && product.compareAtPrice > product.price && (
                <span className="text-xs text-muted line-through">{formatTaka(product.compareAtPrice)}</span>
              )}
            </>
          )}
        </div>
        <div className="mt-auto pt-1">
          <MiniAddToCart product={product} list={list} />
        </div>
      </div>
    </div>
  );
}
