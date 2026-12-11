import type { MetadataRoute } from "next";
import { getProducts } from "@/lib/store";
import { SITE_URL } from "@/lib/seo";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  // This storefront has no dedicated /products listing route — the home
  // page itself is the full catalog — so the only static path is "/".
  const products = await getAllProducts();
  const now = new Date();

  return [
    { url: new URL("/", SITE_URL).toString(), lastModified: now },
    ...products.map((p) => ({
      url: new URL(`/product/${p.slug}`, SITE_URL).toString(),
      lastModified: now,
    })),
  ];
}

async function getAllProducts() {
  const all: { slug: string }[] = [];
  let page = 1;
  // Backend caps `limit` at 100 per page — paginate until a page comes
  // back short of that, rather than assuming the whole catalog fits in
  // one request.
  for (;;) {
    const result = await getProducts({ page, limit: 100 }).catch(() => null);
    if (!result || result.items.length === 0) break;
    all.push(...result.items.map((p) => ({ slug: p.slug })));
    if (result.items.length < 100) break;
    page += 1;
  }
  return all;
}
