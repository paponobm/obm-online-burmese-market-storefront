import Link from "next/link";
import { ProductCard } from "./product-card";
import { FlashCountdown } from "./flash-countdown";
import type { FlashSaleConfig } from "@/lib/store";

// The homepage's admin-curated deal grid — product selection + order +
// optional countdown (Settings → Flash Sale). Disabled or empty just
// renders nothing, same honesty rule as TrustStrip.
// Capped to 6 — exactly one row at the largest grid-cols-6 breakpoint; the
// rest are only ever reachable via "সব অফার দেখুন", same capped-preview
// pattern as the homepage's category grid.
const PREVIEW_COUNT = 6;

export function FlashDeal({ config }: { config: FlashSaleConfig }) {
  if (!config.enabled || config.items.length === 0) return null;
  const preview = config.items.slice(0, PREVIEW_COUNT);

  return (
    <section id="flash-deal">
      {/* The countdown is always its own centered row, above the title/link
          row — kept in normal flow (not absolutely floated) so it reserves
          real space instead of risking an overlap with whatever sits above
          this section. */}
      <div className="mb-3 flex justify-center">
        {config.endsAt && <FlashCountdown endsAt={config.endsAt} />}
      </div>
      <div className="mb-3 flex flex-wrap items-center justify-between gap-y-2">
        <h2 className="text-2xl font-bold text-ink">
          ফ্ল্যাশ <span className="text-amber">ডিল</span>
        </h2>
        <Link href="/flash-deal" className="font-semibold text-amber">
          সব অফার দেখুন →
        </Link>
      </div>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-6">
        {preview.map((p) => (
          <ProductCard key={p.productId} product={p} list={preview} />
        ))}
      </div>
    </section>
  );
}
