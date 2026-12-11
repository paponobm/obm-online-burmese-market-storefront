import { getCategories, getChannelConfig, getFlashSale, getProducts } from "@/lib/store";
import { ProductCard } from "@/components/product-card";
import { TrustStrip } from "@/components/trust-strip";
import { HeroBanner } from "@/components/hero-banner";
import { FlashDeal } from "@/components/flash-deal";
import { CategoryScrollRow } from "@/components/category-scroll-row";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [categories, channel, offers, all, flashSale] = await Promise.all([
    getCategories(),
    getChannelConfig().catch(() => ({
      name: "",
      logoUrl: null,
      heroCoupon: null,
      heroSlides: [],
      heroBannerEnabled: true,
      trustBadges: [],
    })),
    getProducts({ featured: true, limit: 6 }),
    getProducts({ limit: 24 }),
    getFlashSale().catch(() => ({ enabled: false, endsAt: null, items: [] })),
  ]);

  return (
    <div className="space-y-10">
      {(channel.heroBannerEnabled ?? true) && (
        <HeroBanner
          defaultTitle=""
          defaultDescription=""
          defaultCoupon={channel.heroCoupon ?? null}
          slides={channel.heroSlides ?? []}
        />
      )}

      <TrustStrip badges={channel.trustBadges} />

      <section >
        {/* <div className="mb-5 flex items-baseline justify-between">
          <h2 className="font-bold text-2xl">ক্যাটাগরি</h2>
        </div> */}
        {/* Capped to 10 — phones (grid-cols-4) show only the first 8 as 2
            rows; sm (grid-cols-5) reveals all 10 across 2 rows. lg+ switches
            to a continuously auto-sliding, click-and-drag-scrollable single
            row instead of wrapping a 6-per-row grid onto a 2nd row (see
            CategoryScrollRow). */}
        <CategoryScrollRow categories={categories.slice(0, 10)} />
      </section>

      <FlashDeal config={flashSale} />

      <section>
        <h2 className="mb-4 text-2xl font-bold text-red-600">Offer Products</h2>
        {offers.items.length === 0 ? (
          <p className="text-sm text-gray-500">No offer products yet.</p>
        ) : (
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-6">
            {offers.items.map((p) => (
              <ProductCard key={p.productId} product={p} list={offers.items} />
            ))}
          </div>
        )}
      </section>

      <section>
        <h2 className="mb-4 text-2xl font-bold text-gray-900">All Products</h2>
        {all.items.length === 0 ? (
          <p className="text-sm text-gray-500">No products yet.</p>
        ) : (
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4">
            {all.items.map((p) => (
              <ProductCard key={p.productId} product={p} list={all.items} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
