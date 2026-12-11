import { getProducts } from "@/lib/store";
import { ProductCard } from "@/components/product-card";

export const dynamic = "force-dynamic";

// Minimal search-results destination for the header's SearchBox — just the
// term + a grid, no category/price filters yet (those are a later step,
// same as the category listing page itself).
export default async function ProductsPage({
  searchParams,
}: {
  searchParams: { search?: string };
}) {
  const search = searchParams.search?.trim() || undefined;
  const result = await getProducts({ search, limit: 48 });

  return (
    <div>
      <h1 className="mb-4 text-2xl font-bold text-ink">{search ? `"${search}" এর ফলাফল` : "সব পণ্য"}</h1>
      {result.items.length === 0 ? (
        <p className="text-sm text-muted">কোনো পণ্য পাওয়া যায়নি।</p>
      ) : (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4">
          {result.items.map((p) => (
            <ProductCard key={p.productId} product={p} list={result.items} />
          ))}
        </div>
      )}
    </div>
  );
}
