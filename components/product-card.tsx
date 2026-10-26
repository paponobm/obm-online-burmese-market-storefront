import Link from "next/link";
import type { PublicProduct } from "@/lib/store";
import { formatTaka } from "@/lib/store";

export function ProductCard({ product }: { product: PublicProduct }) {
  const discount =
    product.compareAtPrice && product.compareAtPrice > product.price
      ? Math.round(((product.compareAtPrice - product.price) / product.compareAtPrice) * 100)
      : null;
  return (
    <Link
      href={`/product/${product.slug}`}
      className="group relative flex flex-col overflow-hidden rounded-lg border border-gray-200 bg-white"
    >
      {discount !== null && (
        <span className="absolute left-2 top-2 rounded bg-red-600 px-2 py-0.5 text-xs font-bold text-white">
          -{discount}%
        </span>
      )}
      <div className="aspect-square bg-gray-100">
        {product.thumbnailUrl ? (
          // eslint-disable-next-line @next/next/no-img-element -- admin-uploaded product image
          <img src={product.thumbnailUrl} alt={product.name} className="h-full w-full object-cover" />
        ) : (
          <div className="flex h-full items-center justify-center text-4xl text-gray-300">
            {product.name.charAt(0)}
          </div>
        )}
      </div>
      <div className="flex flex-1 flex-col gap-1 p-3">
        <h3 className="line-clamp-2 text-sm font-medium text-gray-900 group-hover:text-[#f15a24]">
          {product.name}
        </h3>
        <div className="mt-auto flex items-baseline gap-2">
          <span className="font-bold text-[#f15a24]">{formatTaka(product.price)}</span>
          {product.compareAtPrice && product.compareAtPrice > product.price && (
            <span className="text-xs text-gray-400 line-through">{formatTaka(product.compareAtPrice)}</span>
          )}
        </div>
        {!product.inStock && <span className="text-xs text-red-600">Out of stock</span>}
      </div>
    </Link>
  );
}
