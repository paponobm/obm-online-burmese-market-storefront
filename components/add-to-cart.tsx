"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useCart } from "@/lib/cart";
import type { PublicProduct } from "@/lib/store";

export function AddToCart({ product }: { product: PublicProduct }) {
  const { add } = useCart();
  const router = useRouter();
  const [quantity, setQuantity] = useState(1);
  const [added, setAdded] = useState(false);

  const addToCart = () => {
    add(
      {
        productId: product.productId,
        slug: product.slug,
        name: product.name,
        image: product.images[0] ?? null,
        price: product.price,
      },
      quantity,
    );
    setAdded(true);
  };

  const orderNow = () => {
    addToCart();
    router.push("/checkout");
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center gap-3">
        <div className="flex items-center rounded border border-gray-300">
          <button
            type="button"
            onClick={() => setQuantity((q) => Math.max(1, q - 1))}
            className="px-3 py-2 text-lg text-gray-600 hover:bg-gray-100"
            aria-label="Decrease quantity"
          >
            −
          </button>
          <span className="w-12 text-center font-semibold">{quantity}</span>
          <button
            type="button"
            onClick={() => setQuantity((q) => q + 1)}
            className="px-3 py-2 text-lg text-gray-600 hover:bg-gray-100"
            aria-label="Increase quantity"
          >
            +
          </button>
        </div>
        <button
          type="button"
          disabled={!product.inStock}
          onClick={addToCart}
          className="flex-1 rounded bg-[#f15a24] px-6 py-3 font-bold uppercase text-white hover:opacity-90 disabled:opacity-50"
        >
          {added ? "Added to cart" : "Add to cart"}
        </button>
      </div>
      <button
        type="button"
        disabled={!product.inStock}
        onClick={orderNow}
        className="w-full rounded bg-[#2e7d32] px-6 py-3 font-bold text-white hover:opacity-90 disabled:opacity-50"
      >
        ক্যাশ অন ডেলিভারিতে অর্ডার করুন
      </button>
      {!product.inStock && <p className="text-sm text-red-600">এই পণ্যটি এখন স্টকে নেই।</p>}
    </div>
  );
}
