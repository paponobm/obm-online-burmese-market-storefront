import { notFound } from "next/navigation";
import { getProduct, formatTaka } from "@/lib/store";
import { AddToCart } from "@/components/add-to-cart";

export const dynamic = "force-dynamic";

export default async function ProductPage({ params }: { params: { slug: string } }) {
  const product = await getProduct(params.slug).catch(() => null);
  if (!product) notFound();

  return (
    <div className="grid gap-8 md:grid-cols-2">
      <div>
        <div className="overflow-hidden rounded-lg bg-white">
          {product.thumbnailUrl ? (
            // eslint-disable-next-line @next/next/no-img-element -- admin-uploaded product image
            <img src={product.thumbnailUrl} alt={product.name} className="w-full object-contain" />
          ) : (
            <div className="flex aspect-square items-center justify-center text-6xl text-gray-300">
              {product.name.charAt(0)}
            </div>
          )}
        </div>
        {product.images.length > 0 && (
          <div className="mt-3 flex flex-wrap gap-2">
            {product.images.map((url) => (
              <div
                key={url}
                className={`h-16 w-16 overflow-hidden rounded-md border-2 bg-white ${
                  url === product.thumbnailUrl ? "border-[#f15a24]" : "border-transparent"
                }`}
              >
                {/* eslint-disable-next-line @next/next/no-img-element -- admin-uploaded product image */}
                <img src={url} alt={product.name} className="h-full w-full object-cover" />
              </div>
            ))}
          </div>
        )}
      </div>
      <div className="space-y-4">
        <h1 className="text-2xl font-bold text-gray-900">{product.name}</h1>
        <div className="flex items-baseline gap-3">
          <span className="text-2xl font-bold text-[#f15a24]">{formatTaka(product.price)}</span>
          {product.compareAtPrice && product.compareAtPrice > product.price && (
            <span className="text-gray-400 line-through">{formatTaka(product.compareAtPrice)}</span>
          )}
        </div>
        {product.description && (
          <p className="whitespace-pre-line text-sm text-gray-700">{product.description}</p>
        )}
        <AddToCart product={product} />
        <div className="space-y-1 border-t pt-4 text-sm text-gray-600">
          {product.category && <p>Category: {product.category.name}</p>}
          {product.brand && <p>Brand: {product.brand.name}</p>}
        </div>
      </div>
    </div>
  );
}
