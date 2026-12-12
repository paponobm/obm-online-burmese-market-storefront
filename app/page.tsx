import Link from "next/link";
import {
  getCategories,
  getChannelConfig,
  getFlashSale,
  getHealthTips,
  getProducts,
  getProductSections,
  getReviews,
  STORE_NAME,
} from "@/lib/store";
import { HeroBanner } from "@/components/hero-banner";
import { FlashDeal } from "@/components/flash-deal";
import { ProductSections } from "@/components/product-sections";
import { CategoryScrollRow } from "@/components/category-scroll-row";
import { ComboBanner } from "@/components/combo-banner";
import { HelpCards } from "@/components/help-cards";
import { AllProductsGrid } from "@/components/all-products-grid";
import { Reviews } from "@/components/reviews";
import { HealthTips } from "@/components/health-tips";
import { BrandsSection } from "@/components/brands-section";
import { RecentlyViewed } from "@/components/recently-viewed";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [categories, channel, all, flashSale, productSections, reviews, healthTips] = await Promise.all([
    getCategories(),
    getChannelConfig().catch(() => null),
    getProducts({ limit: 20 }),
    getFlashSale().catch(() => ({ enabled: false, endsAt: null, items: [] })),
    getProductSections().catch(() => ({ sections: [] })),
    getReviews().catch(() => []),
    getHealthTips().catch(() => []),
  ]);

  return (
    <div className="space-y-10">
      {(channel?.heroBannerEnabled ?? true) && (
        <HeroBanner
          defaultTitle=""
          defaultDescription=""
          defaultCoupon={channel?.heroCoupon ?? null}
          slides={channel?.heroSlides ?? []}
        />
      )}

      <section>
        {/* Capped to 10 — phones (grid-cols-4) show only the first 8 as 2
            rows; sm (grid-cols-5) reveals all 10 across 2 rows. lg+ switches
            to a continuously auto-sliding, click-and-drag-scrollable single
            row instead of wrapping a 6-per-row grid onto a 2nd row (see
            CategoryScrollRow). */}
        <CategoryScrollRow categories={categories.slice(0, 10)} />
      </section>

      <FlashDeal config={flashSale} />

      <ProductSections sections={productSections.sections} />

      {/* <ComboBanner configs={channel?.comboBanners ?? []} /> */}

      {/* <HelpCards storeName={channel?.name ?? STORE_NAME} customerCarePhone={channel?.customerCarePhone ?? null} /> */}

      <section>
        <div className="mb-3 flex items-baseline justify-between">
          <h2 className="font-display text-2xl font-bold">
            সকল <span className="text-amber">পণ্য</span>
          </h2>
          <Link href="/products" className="font-semibold text-amber">
            সব পণ্য দেখুন →
          </Link>
        </div>
        {all.items.length === 0 ? (
          <p className="text-muted">এখনো কোনো পণ্য যোগ করা হয়নি।</p>
        ) : (
          <AllProductsGrid initialItems={all.items} initialTotal={all.total} initialPage={all.page} />
        )}
      </section>

      <Reviews reviews={reviews} />

      <HealthTips tips={healthTips} />

      <BrandsSection brands={channel?.brands ?? []} />

      <RecentlyViewed />
    </div>
  );
}
