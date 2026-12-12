"use client";

import { useCart } from "@/lib/cart";
import { bn } from "@/lib/bn-digits";
import type { ProductVariantOption, PublicProduct } from "@/lib/store";

// The product card's compact cart control — a single full-width button
// until it's in the cart, then a +/- stepper.
export function MiniAddToCart({
  product,
  list,
  variant,
}: {
  product: PublicProduct;
  // Only used by the "pick a variant first" trigger below, so the
  // quick-view modal it opens can step through the same siblings the card's
  // own ProductLink would.
  list?: PublicProduct[];
  // Pass this once a specific variant has been resolved (e.g. QuickViewModal's
  // own variant picker, passing its currently-selected one) — adds/steps
  // that variant's own line instead of the base product's, and skips the
  // "pick a variant first" trigger below. Leave unset (the default, for
  // every plain grid/list card) so a hasVariants product doesn't get added
  // at a price/SKU nobody actually chose.
  variant?: ProductVariantOption | null;
}) {
  const { items, add, setQuantity, remove } = useCart();

  // A size/variant has to be picked before this can be added for real — the
  // base product's own price/id isn't a real orderable SKU once it has
  // variants. Opens the same quick-view modal the card's image/name already
  // do, where the actual variant picker + add control (see below, via the
  // `variant` prop) lives.
  if (product.hasVariants && variant === undefined) {
    return (
      <button
        type="button"
        onClick={(e) => {
          e.preventDefault();
          window.dispatchEvent(new CustomEvent("obm-quick-view", { detail: { product, list } }));
        }}
        className="flex h-11 w-full select-none flex-col items-center justify-center rounded-lg bg-amber text-center leading-tight"
      >
        <span className="block text-md font-semibold text-white">
          {product.variantOptionLabel
            ? `${bn(product.variantCount ?? 0)}টি ${product.variantOptionLabel}`
            : "ভ্যারিয়েন্ট"}
        </span>
        <span className="block text-[10px] text-white/80">সিলেক্ট করে কার্টে যোগ করুন</span>
      </button>
    );
  }

  const variantId = variant?.id;
  // Two variants of the same product are different lines (different
  // price/SKU) — keyed on productId+variantId together, same as the cart
  // context's own sameLine().
  const line = items.find((x) => x.productId === product.productId && x.variantId === variantId);

  // Orderable regardless of current stock — a sale isn't turned away just
  // because the shelf is briefly empty; stock only matters later, at
  // fulfillment.
  if (!line) {
    return (
      <button
        type="button"
        onClick={(e) => {
          e.preventDefault();
          add(
            {
              productId: product.productId,
              variantId,
              variantLabel: variant?.label ?? undefined,
              slug: product.slug,
              name: product.name,
              image: variant?.imageUrl ?? product.thumbnailUrl,
              price: variant?.price ?? product.price,
            },
            1,
          );
        }}
        className="flex h-11 w-full items-center justify-center rounded-lg bg-amber text-center text-base font-semibold text-white"
      >
        + কার্টে যোগ করুন
      </button>
    );
  }

  return (
    <div
      className="flex h-11 items-center overflow-hidden rounded-lg border border-amber"
      onClick={(e) => e.preventDefault()}
    >
      <button
        type="button"
        onClick={() =>
          line.quantity <= 1
            ? remove(product.productId, variantId)
            : setQuantity(product.productId, line.quantity - 1, variantId)
        }
        className="h-full flex-1 bg-amber text-sm font-bold text-white"
        aria-label="কমান"
      >
        −
      </button>
      <span className="w-8 shrink-0 text-center text-sm font-semibold">{line.quantity}</span>
      <button
        type="button"
        onClick={() => setQuantity(product.productId, line.quantity + 1, variantId)}
        className="h-full flex-1 bg-amber text-sm font-bold text-white"
        aria-label="বাড়ান"
      >
        +
      </button>
    </div>
  );
}
