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
            <div className="mb-3 flex flex-wrap items-center justify-between gap-y-2">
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
