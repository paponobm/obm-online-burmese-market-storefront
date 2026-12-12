import { ProductArt } from "./product-art";
import { MiniAddToCart } from "./mini-add-to-cart";
import { ProductLink } from "./product-link";
import { CountryFlag } from "./country-flag";
import { formatTaka, type PublicProduct } from "@/lib/store";

export function importCountry(product: PublicProduct): string | null {
  // "Origin" is the only key the admin page writes now; "Country"/"দেশ"/
  // "আমদানি" are kept so older, pre-redesign data still shows.
  const spec = product.specifications?.find((s) => /origin|country|import|দেশ|আমদানি/i.test(s.key));
  return spec?.value.trim() || null;
}

// The reusable card for anywhere products are listed in this fuller style
// (quiz results, combo builder picker, recently viewed, health tips) that
// also wants the country-of-origin badge and the richer SVG placeholder art
// — the homepage/flash-deal grids keep using the plainer ProductCard.
export function ProductDealCard({ product, list }: { product: PublicProduct; list?: PublicProduct[] }) {
  const discount =
    product.compareAtPrice && product.compareAtPrice > product.price
      ? Math.round(((product.compareAtPrice - product.price) / product.compareAtPrice) * 100)
      : 0;
  const country = importCountry(product);

  return (
    <div className="flex h-full w-full flex-col overflow-hidden rounded-card border border-line bg-surface">
      <ProductLink product={product} list={list} className="relative block aspect-square w-full bg-leaf-soft">
        {discount > 0 && (
          <span className="absolute left-2 top-2 z-10 rounded-md bg-danger px-1.5 py-0.5 text-xs font-bold text-white">
            -{discount}%
          </span>
        )}
        {country && (
          <span className="absolute right-2 top-2 z-10 inline-flex items-center gap-1 rounded-md border border-line bg-surface px-1.5 py-0.5 text-xs font-semibold text-ink">
            <CountryFlag country={country} />
            {country}
          </span>
        )}
        <ProductArt name={product.name} categoryName={product.category?.name ?? null} thumbnailUrl={product.thumbnailUrl} />
      </ProductLink>
      <div className="flex flex-1 flex-col gap-1.5 p-3">
        <ProductLink product={product} list={list} className="line-clamp-2 text-left text-sm font-semibold leading-snug text-ink">
          {product.name}
        </ProductLink>
        {product.slogan && <p className="mb-3 line-clamp-1 text-xs text-muted">{product.slogan}</p>}

        <div className="mt-auto flex items-baseline gap-2">
          {product.hasVariants ? (
            <b className="font-display text-lg font-bold text-amber">
              {formatTaka(product.minPrice ?? product.price)}
              {product.maxPrice !== undefined && product.maxPrice !== product.minPrice
                ? `–${formatTaka(product.maxPrice)}`
                : ""}
            </b>
          ) : (
            <>
              <b className="font-display text-lg font-bold text-amber">{formatTaka(product.price)}</b>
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
