export const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3000/api";

  // export const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "https://obm-central-commerce-hub-backend.onrender.com";
export const CHANNEL_SLUG = "online-burmese-market";

export const STORE_NAME = "Online Burmese Market";

// Footer/call-request placeholders — generic, non-committal text until the
// real operating details are supplied; edit before launch.
export const STORE_HOURS = "সকাল ৯টা থেকে রাত ১০টা";
export const STORE_ADDRESS = "ঢাকা, বাংলাদেশ";

export interface ProductSpecification {
  key: string;
  value: string;
}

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
  // The product's primary category — null when it was only tagged via the
  // admin's multi-category picker and never given a primary one. `categories`
  // (below) always has the full set either way, so callers that need a
  // category name to show should fall back to categories[0] rather than
  // treating `category: null` as "no category."
  category: { id: string; name: string; slug: string } | null;
  categories: { id: string; name: string; slug: string }[];
  brand: { id: string; name: string } | null;
  inStock: boolean;
  slogan: string | null;
  shortDescription: string | null;
  specifications: ProductSpecification[] | null;
  // "কার জন্য" tags (e.g. "পরিবারের জন্য") — admin-set in Specifications / Key
  // Features, multi-select. Empty for a product never tagged.
  forWho: string[];
  hasVariants: boolean;
  // Only present when hasVariants — the deal card's "৳min–৳max" range and
  // its variant-count button label. variantOptionLabel is the attribute
  // name (e.g. "সাইজ") when the product's variants were all generated from a
  // single Step 1 option; null otherwise.
  minPrice?: number;
  maxPrice?: number;
  variantCount?: number;
  variantOptionLabel?: string | null;
  // The actual pickable list, same gate as minPrice/maxPrice.
  variants?: ProductVariantOption[];
}

// getProduct (single product by slug) returns these extra SEO fields on top
// of PublicProduct — the admin's per-channel SEO-tab override if set, else
// the master product's own SEO-tab fields, resolved server-side. getProducts
// (list endpoint) doesn't include these.
export interface PublicProductDetail extends PublicProduct {
  seoTitle: string | null;
  seoDescription: string | null;
  focusKeywords: string[] | null;
}

export interface ProductVariantOption {
  id: string;
  label: string | null;
  price: number;
  compareAtPrice: number | null;
  imageUrl: string | null;
  inStock: boolean;
  isDefault: boolean;
}

export interface PublicCategory {
  id: string;
  name: string;
  slug: string;
  parentId: string | null;
  imageUrl: string | null;
  slogan: string | null;
  // Rich-text HTML (admin-authored) — the long-form buying-guide copy shown
  // at the bottom of this category's /category/[slug] page.
  description: string | null;
  productCount: number;
}

// One pill in the header's scrolling trust strip (Settings → Badge &
// Category → Trust Badges) — `icon` is a fixed key the admin picks from,
// matched against TrustStrip's own icon set; an unrecognized key falls back
// to a generic shield there.
export interface TrustBadge {
  text: string;
  icon: string;
}

export interface HeroSlide {
  image: string;
  title?: string;
  description?: string;
  coupon?: { label: string; code: string } | null;
}

export interface ComboTier {
  title: string;
  description: string;
  // The real discount this tier applies to the combo's own group subtotal.
  discountPercent?: number;
  // Waives the Settings → Other Settings → Delivery charge for the whole
  // order once this combo group's own subtotal reaches this tier.
  freeDelivery?: boolean;
  // Marks this as the VIP tier — reaching it shows the checkout's VIP
  // banner. The real coupon only exists once the order is actually placed.
  vip?: boolean;
}

export interface ComboBannerConfig {
  newBadge: boolean;
  title: string;
  description: string;
  tiers: ComboTier[];
}

// Fixed platform palette — keep in sync with the backend's
// SOCIAL_LINK_PLATFORMS (social-link.dto.ts).
export type SocialPlatform = "facebook" | "instagram" | "youtube" | "tiktok" | "whatsapp" | "website";

export interface SocialLink {
  platform: SocialPlatform;
  url: string;
}

// One card in the homepage's "আমাদের ব্র্যান্ড" row — a logo that links out to
// that brand's own website.
export interface Brand {
  name: string;
  logoUrl: string;
  link: string;
}

export interface Coupon {
  code: string;
  discountPercent: number;
  description?: string;
}

export interface SpendingReward {
  amount: number;
  description: string;
  discountPercent?: number;
  freeDelivery?: boolean;
}

export interface QuantityDiscount {
  quantity: number;
  discountPercent: number;
  description?: string;
}

// The subset of the channel's themeConfig this storefront reads.
export interface ChannelConfig {
  name: string;
  logoUrl: string | null;
  heroCoupon: { label: string; code: string } | null;
  heroSlides: HeroSlide[];
  // Whole-section on/off switch (Settings → Logo & Banner) — off hides the
  // hero banner regardless of heroSlides/heroCoupon; missing/undefined
  // (older fetch of this type) is treated as on by the page that reads it.
  heroBannerEnabled: boolean;
  trustBadges: TrustBadge[];
  comboBanners: ComboBannerConfig[];
  customerCarePhone: string | null;
  socialLinks: SocialLink[];
  // The cart drawer's minimum-order nudge/gate (taka) — Settings → Other
  // Settings. null means no minimum.
  minimumOrderAmount: number | null;
  // The cart drawer's stacked spend-more nudges — Settings → Other Settings.
  // Shown lowest amount first. Empty means nothing shows.
  spendingRewards: SpendingReward[];
  // The product page's buy-box quantity tiers — Settings → Other Settings.
  // Empty means every buy-box only shows the single quantity-1 tile.
  quantityDiscounts: QuantityDiscount[];
  // The flat delivery charge (taka). null means no delivery charge at all.
  deliveryCharge: number | null;
  // Every coupon code checkout's coupon field actually matches (hero banner
  // + Other Settings, merged). Empty means no code ever matches anything.
  coupons: Coupon[];
  // The homepage's "আমাদের ব্র্যান্ড" logo row. Empty means that section
  // doesn't render.
  brands: Brand[];
  // Settings → Marketing & SEO — this channel's own tracking/verification
  // IDs. Each script/tag only loads on the storefront when its own ID is
  // set.
  googleAnalyticsId: string | null;
  metaPixelId: string | null;
  googleTagManagerId: string | null;
  googleSiteVerification: string | null;
}

export async function getChannelConfig(): Promise<ChannelConfig> {
  return getJson<ChannelConfig>("");
}

export interface FlashSaleConfig {
  enabled: boolean;
  endsAt: string | null;
  items: PublicProduct[];
}

export function getFlashSale(): Promise<FlashSaleConfig> {
  return getJson<FlashSaleConfig>("/flash-sale");
}

// Extra admin-named homepage product rows (e.g. "আচার", "চকলেট") —
// Settings → Product Sections. `index` is the section's position in the
// admin's list, used as its "view all" page id (the title itself is free
// Bengali text, not a safe/unique URL slug).
export interface ProductSection {
  index: number;
  title: string;
  items: PublicProduct[];
}

export function getProductSections(): Promise<{ sections: ProductSection[] }> {
  return getJson<{ sections: ProductSection[] }>("/product-sections");
}

// Admin-curated via Settings → Checkout Management — the order-confirmation
// page's "একই পার্সেলে যোগ করুন" upsell strip. durationMinutes is relative:
// the countdown starts fresh when the confirmation page loads, unlike Flash
// Sale's single shared endsAt deadline.
export interface CheckoutUpsellConfig {
  enabled: boolean;
  durationMinutes: number;
  discountPercent: number;
  items: PublicProduct[];
}

export function getCheckoutUpsell(): Promise<CheckoutUpsellConfig> {
  return getJson<CheckoutUpsellConfig>("/checkout-upsell");
}

export interface CartSuggestionsConfig {
  items: PublicProduct[];
}

export function getCartSuggestions(): Promise<CartSuggestionsConfig> {
  return getJson<CartSuggestionsConfig>("/cart-suggestions");
}

export interface QuizSubConfig {
  label: string;
  description: string;
  items: PublicProduct[];
  // One further nesting level ("sub-sub-category"). Empty when this
  // sub-category wasn't given any.
  subs: QuizSubConfig[];
}

export interface QuizProblemConfig {
  label: string;
  description: string;
  subs: QuizSubConfig[];
}

export interface QuizConfig {
  problems: QuizProblemConfig[];
}

// Admin-curated via Settings → Badge & Category → Problem — the symptom-
// finder quiz's categories, sub-categories, and real product assignments.
// Empty just means the quiz has no questions to show.
export function getQuiz(): Promise<QuizConfig> {
  return getJson<QuizConfig>("/quiz");
}

export interface Review {
  customerName: string;
  location: string | null;
  rating: number;
  text: string;
  // null when not linked, or when the linked product is no longer
  // published/active on this channel.
  product: { name: string; slug: string } | null;
}

// Admin-curated via Settings → Review — empty means the section doesn't
// render (no sample testimonials are ever shipped).
export function getReviews(): Promise<Review[]> {
  return getJson<Review[]>("/reviews");
}

export interface HealthTip {
  title: string;
  // Resolved category names — a category that's since been
  // unpublished/deleted just drops out of this list.
  categories: string[];
  // Parallel to `categories` above — usable to fetch real products from
  // these same categories for the detail page's "এই সমস্যায় কাজে লাগবে" row.
  categoryIds: string[];
  readMinutes: number | null;
  description: string;
  points: string[];
  // Specific, admin-picked products, resolved server-side. Empty means no
  // specific picks were made; the detail page then falls back to the tip's
  // own category.
  items: PublicProduct[];
}

// Admin-curated via Settings → Health Tips — empty means the section
// doesn't render.
export function getHealthTips(): Promise<HealthTip[]> {
  return getJson<HealthTip[]>("/health-tips");
}

export interface PolicySection {
  title: string;
  points: string[];
}

// Admin-curated via Settings → Policy — the /policy page's sections. Always
// has at least the backend's own two default sections even on a channel
// that's never touched this tab.
export function getPolicy(): Promise<PolicySection[]> {
  return getJson<PolicySection[]>("/policy");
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
  // Set only when this order's own combo group reached a VIP-flagged
  // pricing tier — a real, unique coupon the backend just generated, shown
  // once on this confirmation page. null/absent means this order didn't
  // qualify.
  vipCoupon?: { code: string; discountPercent: number } | null;
}

async function getJson<T>(path: string): Promise<T> {
  const res = await fetch(`${API_URL}/store/${CHANNEL_SLUG}${path}`, { cache: "no-store" });
  if (!res.ok) throw new Error(`Request failed (${res.status})`);
  // A `null`-returning endpoint (e.g. price-range with zero matches) sends
  // an empty body, not the literal "null". res.json() throws on that empty
  // body, which would crash the whole page (e.g. a no-results search) with
  // Next's generic error screen.
  const text = await res.text();
  return (text ? JSON.parse(text) : null) as T;
}

// The backend's category list is global (not scoped per channel), but this
// channel's own subset is curated server-side (Settings → Badge & Category →
// categorySlugs) and this endpoint already returns just that subset.
export function getCategories(): Promise<PublicCategory[]> {
  return getJson<PublicCategory[]>("/categories");
}

export function getProducts(
  params: {
    featured?: boolean;
    limit?: number;
    page?: number;
    categoryId?: string;
    search?: string;
    minPrice?: number;
    maxPrice?: number;
  } = {},
) {
  const qs = new URLSearchParams();
  if (params.featured !== undefined) qs.set("featured", String(params.featured));
  if (params.limit) qs.set("limit", String(params.limit));
  if (params.page) qs.set("page", String(params.page));
  if (params.categoryId) qs.set("categoryId", params.categoryId);
  if (params.search) qs.set("search", params.search);
  if (params.minPrice !== undefined) qs.set("minPrice", String(params.minPrice));
  if (params.maxPrice !== undefined) qs.set("maxPrice", String(params.maxPrice));
  const suffix = qs.toString() ? `?${qs}` : "";
  return getJson<ProductPage>(`/products${suffix}`);
}

export function getProduct(slug: string) {
  return getJson<PublicProductDetail>(`/products/${slug}`);
}

// The price-filter slider's own "lowest to highest" bounds — the real
// floor/ceiling across whatever category/search is active, ignoring any
// price selection already made on the slider itself. null when nothing
// matches (no slider to show).
export function getPriceBounds(params: { categoryId?: string; search?: string } = {}) {
  const qs = new URLSearchParams();
  if (params.categoryId) qs.set("categoryId", params.categoryId);
  if (params.search) qs.set("search", params.search);
  const suffix = qs.toString() ? `?${qs}` : "";
  return getJson<{ min: number; max: number } | null>(`/products/price-range${suffix}`);
}

export interface UpdatedOrderItem {
  productId: string;
  productName: string;
  variantLabel: string | null;
  quantity: number;
  unitPrice: string;
  discount: string;
  total: string;
}

// What the checkout-upsell "অর্ডারে যোগ করুন" add returns — the order's own
// authoritative totals and full item list after the add, so the
// confirmation page's order summary can sync to what was actually charged
// rather than guess at it client-side.
export interface UpdatedOrder {
  id: string;
  subtotal: string;
  discount: string;
  shippingFee: string;
  total: string;
  items: UpdatedOrderItem[];
}

// The "একই পার্সেলে যোগ করুন" strip's add action — appends one admin-curated
// product to the order just placed, at that feature's real server-computed
// discount, with no added delivery charge.
export async function addUpsellItem(orderId: string, productId: string): Promise<UpdatedOrder> {
  const res = await fetch(`${API_URL}/store/${CHANNEL_SLUG}/orders/${orderId}/upsell-items`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ productId }),
  });
  const body = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(Array.isArray(body.message) ? body.message.join(", ") : (body.message ?? "যোগ করা গেল না"));
  }
  return body as UpdatedOrder;
}

export async function placeOrder(payload: {
  customerName: string;
  customerPhone: string;
  shippingAddress: string;
  notes?: string;
  items: { productId: string; variantId?: string; quantity: number; comboGroupId?: string }[];
  couponCode?: string;
}): Promise<CreatedOrder> {
  const res = await fetch(`${API_URL}/store/${CHANNEL_SLUG}/orders`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  const body = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(Array.isArray(body.message) ? body.message.join(", ") : (body.message ?? "Order failed"));
  }
  return body as CreatedOrder;
}

// Saves an unfinished checkout so it shows as Incomplete in the admin.
// Failure is silent on purpose: the customer's order is not affected.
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

export interface CallRequestResult {
  requestCode: string;
}

// "ফ্রি কল-পরামর্শ নিন" — a visitor asks to be called back instead of
// browsing/ordering themselves. Reviewed centrally in the admin's
// Counseling page, not scoped to this one storefront, though the request
// still records which channel it came from for reference.
export async function createCallRequest(payload: { name: string; phone: string; problem: string }): Promise<CallRequestResult> {
  const res = await fetch(`${API_URL}/store/${CHANNEL_SLUG}/call-requests`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  const body = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(Array.isArray(body.message) ? body.message.join(", ") : (body.message ?? "Request failed"));
  }
  return body as CallRequestResult;
}

export function formatTaka(value: number): string {
  return `${new Intl.NumberFormat("en-US", { maximumFractionDigits: 0 }).format(value)}৳`;
}
