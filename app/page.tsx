import { getCategories, getProducts } from "@/lib/store";
import { ProductCard } from "@/components/product-card";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [categories, offers, all] = await Promise.all([
    getCategories(),
    getProducts({ featured: true, limit: 6 }),
    getProducts({ limit: 24 }),
  ]);

  return (
    <div className="space-y-10">
      <section>
        <div className="mb-4 flex items-end justify-between">
          <h2 className="text-2xl font-bold text-gray-900">Categories</h2>
        </div>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {categories.map((c) => (
            <div
              key={c.id}
              className="flex h-24 items-center justify-center rounded-lg bg-[#f15a24] px-3 text-center font-bold text-white"
            >
              {c.name}
            </div>
          ))}
          {categories.length === 0 && <p className="text-sm text-gray-500">No categories yet.</p>}
        </div>
      </section>

      <section>
        <h2 className="mb-4 text-2xl font-bold text-red-600">Offer Products</h2>
        {offers.items.length === 0 ? (
          <p className="text-sm text-gray-500">No offer products yet.</p>
        ) : (
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-6">
            {offers.items.map((p) => (
              <ProductCard key={p.productId} product={p} />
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
              <ProductCard key={p.productId} product={p} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
