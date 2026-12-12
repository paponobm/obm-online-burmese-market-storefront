import { notFound } from "next/navigation";
import { ProductCard } from "@/components/product-card";
import { getProductSections } from "@/lib/store";

export const dynamic = "force-dynamic";

// "সব দেখুন" from one of the homepage's named product-section rows (Settings
// → Product Sections) — the same admin-curated items, just the full set
// instead of the 6-item preview. `index` is that section's position in the
// admin's list (see ProductSection's own comment for why).
export default async function ProductSectionPage({ params }: { params: { index: string } }) {
  const { index } = params;
  const { sections } = await getProductSections().catch(() => ({ sections: [] }));
  const section = sections.find((s) => String(s.index) === index);
  if (!section) notFound();

  return (
    <div className="flex flex-col gap-4">
      <h1 className="text-xl font-bold text-ink">{section.title}</h1>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
        {section.items.map((p) => (
          <ProductCard key={p.productId} product={p} list={section.items} />
        ))}
      </div>
    </div>
  );
}
