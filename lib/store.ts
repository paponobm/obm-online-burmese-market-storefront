// export const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3000/api";
 export const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "https://obm-central-commerce-hub-backend.onrender.com";
export const CHANNEL_SLUG = "online-burmese-market";

export const STORE_NAME = "Online Burmese Market";

export interface PublicProduct {
  productId: string;
  name: string;
  slug: string;
  description: string | null;
  price: number;
  compareAtPrice: number | null;
  isFeatured: boolean;
  // The single cover image — listing cards, cart, and the main product
  // image all use this. Falls back to images[0] on the backend, so it can
  // still be null if the product has no images at all.
  thumbnailUrl: string | null;
  images: string[];
  category: { id: string; name: string } | null;
  brand: { id: string; name: string } | null;
  inStock: boolean;
}


export interface PublicCategory {
  id: string;
  name: string;
  slug: string;
  parentId: string | null;
}

export interface ProductPage {
  items: PublicProduct[];
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface CreatedOrder {
  id: string;
  orderNumber: string;
  total: string;
}

async function getJson<T>(path: string): Promise<T> {
  const res = await fetch(`${API_URL}/store/${CHANNEL_SLUG}${path}`, { cache: "no-store" });
  if (!res.ok) throw new Error(`Request failed (${res.status})`);
  return res.json() as Promise<T>;
}

export function getCategories() {
  return getJson<PublicCategory[]>("/categories");
}

export function getProducts(params: { featured?: boolean; limit?: number } = {}) {
  const qs = new URLSearchParams();
  if (params.featured !== undefined) qs.set("featured", String(params.featured));
  if (params.limit) qs.set("limit", String(params.limit));
  const suffix = qs.toString() ? `?${qs}` : "";
  return getJson<ProductPage>(`/products${suffix}`);
}

export function getProduct(slug: string) {
  return getJson<PublicProduct>(`/products/${slug}`);
}

export async function placeOrder(payload: {
  customerName: string;
  customerPhone: string;
  shippingAddress: string;
  notes?: string;
  items: { productId: string; quantity: number }[];
}): Promise<CreatedOrder> {
  const res = await fetch(`${API_URL}/store/${CHANNEL_SLUG}/orders`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  const body = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(Array.isArray(body.message) ? body.message.join(", ") : body.message ?? "Order failed");
  }
  return body as CreatedOrder;
}

// Saves an unfinished checkout so it shows as Incomplete in the admin. Failure
// is silent on purpose: the customer's order is not affected by it.
export async function saveCheckoutLead(payload: {
  customerPhone: string;
  customerName?: string;
  shippingAddress?: string;
  items: { productId: string; quantity: number }[];
}): Promise<void> {
  await fetch(`${API_URL}/store/${CHANNEL_SLUG}/checkout-leads`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  }).catch(() => undefined);
}

export function formatTaka(value: number): string {
  return `${new Intl.NumberFormat("en-US", { maximumFractionDigits: 0 }).format(value)}৳`;
}
