import Link from "next/link";
import { ProductCard } from "./product-card";
import type { ProductSection } from "@/lib/store";

const PREVIEW_COUNT = 6;

// The homepage's extra, admin-named product rows (Settings → Product
// Sections) — one of these per section the admin has set up, each in the
// same title + "সব দেখুন" + 6-product-grid shape as FlashDeal, just without
// a countdown.
export function ProductSections({ sections }: { sections: ProductSection[] }) {
  if (sections.length === 0) return null;

  return (
    <>
      {sections.map((section) => {
        const preview = section.items.slice(0, PREVIEW_COUNT);
        return (
          <section key={section.index}>
            {/* Sticks right under the header (top-16 ≈ its height) while this
                section's own grid scrolls past — a plain `position: sticky`
                child releases on its own once its <section> parent's bottom
                edge passes, so the next section's title takes over right
                after, no JS needed. Phone screens only — `sm:static` turns
                it back into a normal, non-sticky row from `sm` up. */}
            <div className="sticky top-16 z-30 mb-3 flex flex-wrap items-center justify-between gap-y-2 border-b border-line bg-bg py-2 sm:static sm:border-none sm:bg-transparent sm:py-0">
              <h2 className="text-2xl font-bold text-ink">{section.title}</h2>
              <Link href={`/product-section/${section.index}`} className="font-semibold text-amber">
                সব দেখুন →
              </Link>
            </div>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-6">
              {preview.map((p) => (
                <ProductCard key={p.productId} product={p} list={preview} />
              ))}
            </div>
          </section>
        );
      })}
    </>
  );
}
