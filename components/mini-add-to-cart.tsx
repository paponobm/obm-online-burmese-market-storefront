"use client";

import { useCart } from "@/lib/cart";
import type { PublicProduct } from "@/lib/store";

// The product card's compact cart control — a single full-width button
// until it's in the cart, then a +/- stepper.
export function MiniAddToCart({ product }: { product: PublicProduct }) {
  const { items, add, setQuantity, remove } = useCart();
  const line = items.find((x) => x.productId === product.productId);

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
              slug: product.slug,
              name: product.name,
              image: product.thumbnailUrl,
              price: product.price,
            },
            1,
          );
        }}
        className="block w-full rounded-lg bg-amber py-2 text-center text-sm font-semibold text-white"
      >
        + কার্টে যোগ করুন
      </button>
    );
  }

  return (
    <div
      className="flex items-center overflow-hidden rounded-lg border border-amber"
      onClick={(e) => e.preventDefault()}
    >
      <button
        type="button"
        onClick={() => (line.quantity <= 1 ? remove(product.productId) : setQuantity(product.productId, line.quantity - 1))}
        className="h-8 flex-1 bg-amber text-sm font-bold text-white"
        aria-label="কমান"
      >
        −
      </button>
      <span className="w-8 shrink-0 text-center text-sm font-semibold">{line.quantity}</span>
      <button
        type="button"
        onClick={() => setQuantity(product.productId, line.quantity + 1)}
        className="h-8 flex-1 bg-amber text-sm font-bold text-white"
        aria-label="বাড়ান"
      >
        +
      </button>
    </div>
  );
}
