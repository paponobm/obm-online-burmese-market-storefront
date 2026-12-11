import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getProduct, formatTaka } from "@/lib/store";
import { AddToCart } from "@/components/add-to-cart";
import { TrackView } from "@/components/track-view";
import { absoluteUrl, stripHtml } from "@/lib/seo";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: { slug: string };
}): Promise<Metadata> {
  const product = await getProduct(params.slug).catch(() => null);
  if (!product) return {};

  const title = product.seoTitle || product.name;
  const description =
    product.seoDescription || (product.description ? stripHtml(product.description) : undefined);
  const url = absoluteUrl(`/product/${product.slug}`);
  const image = product.thumbnailUrl ?? undefined;

  return {
    title,
    description,
    keywords: product.focusKeywords?.length ? product.focusKeywords : undefined,
    alternates: { canonical: url },
    openGraph: {
      type: "website",
      title,
      description,
      url,
      images: image ? [{ url: image }] : undefined,
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: image ? [image] : undefined,
    },
  };
}

export default async function ProductPage({ params }: { params: { slug: string } }) {
  const product = await getProduct(params.slug).catch(() => null);
  if (!product) notFound();

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    description: product.description ? stripHtml(product.description, 500) : undefined,
    image: product.images.length ? product.images : product.thumbnailUrl ? [product.thumbnailUrl] : undefined,
    url: absoluteUrl(`/product/${product.slug}`),
    brand: product.brand ? { "@type": "Brand", name: product.brand.name } : undefined,
    offers: {
      "@type": "Offer",
      priceCurrency: "BDT",
      price: product.price,
      availability: product.inStock
        ? "https://schema.org/InStock"
        : "https://schema.org/OutOfStock",
      url: absoluteUrl(`/product/${product.slug}`),
    },
  };

  return (
    <div className="grid gap-8 md:grid-cols-2">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <TrackView productId={product.productId} />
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
                  url === product.thumbnailUrl ? "border-amber" : "border-transparent"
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
          <span className="text-2xl font-bold text-amber">{formatTaka(product.price)}</span>
          {product.compareAtPrice && product.compareAtPrice > product.price && (
            <span className="text-gray-400 line-through">{formatTaka(product.compareAtPrice)}</span>
          )}
        </div>
        {product.description && (
          <div
            className="rich-content text-sm text-gray-700"
            dangerouslySetInnerHTML={{ __html: product.description }}
          />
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
