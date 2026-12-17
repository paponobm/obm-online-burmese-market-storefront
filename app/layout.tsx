import type { Metadata } from "next";
import "./globals.css";
import { CartProvider } from "@/lib/cart";
import { ThemeProvider, THEME_INIT_SCRIPT } from "@/lib/theme";
import { Header } from "@/components/header";
import { TrustStrip } from "@/components/trust-strip";
import { QuickViewModal } from "@/components/quick-view-modal";
import { RouteTracker } from "@/components/route-tracker";
import { Footer } from "@/components/footer";
import { ToastHost } from "@/components/toast-host";
import { WhatsappWidget } from "@/components/whatsapp-widget";
import { MobileBottomNav } from "@/components/mobile-bottom-nav";
import { getCategories, getChannelConfig, STORE_NAME } from "@/lib/store";
import { SITE_URL } from "@/lib/seo";

const DEFAULT_DESCRIPTION = `Shop at ${STORE_NAME}`;

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: STORE_NAME, template: `%s | ${STORE_NAME}` },
  description: DEFAULT_DESCRIPTION,
  openGraph: {
    type: "website",
    siteName: STORE_NAME,
    title: STORE_NAME,
    description: DEFAULT_DESCRIPTION,
  },
  twitter: {
    card: "summary_large_image",
    title: STORE_NAME,
    description: DEFAULT_DESCRIPTION,
  },
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  // Falls back to the hardcoded name + no logo if the API is briefly
  // unreachable — a layout-level fetch failure would otherwise take down
  // every page, not just one route.
  const channel = await getChannelConfig().catch(() => ({
    name: STORE_NAME,
    logoUrl: null,
    heroCoupon: null,
    heroSlides: [],
    heroBannerEnabled: true,
    trustBadges: [],
    comboBanners: [],
    customerCarePhone: null,
    socialLinks: [],
    minimumOrderAmount: null,
    spendingRewards: [],
    quantityDiscounts: [],
    deliveryCharge: null,
    coupons: [],
    brands: [],
    googleAnalyticsId: null,
    metaPixelId: null,
    googleTagManagerId: null,
    googleSiteVerification: null,
  }));
  const categories = await getCategories().catch(() => []);

  return (
    <html lang="bn">
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
      </head>
      <body className="flex min-h-screen flex-col bg-bg text-ink antialiased">
        <ThemeProvider>
          <CartProvider quantityDiscounts={channel.quantityDiscounts}>
            <div className="border-b border-line bg-bg py-1.5">
              <div className="mx-auto max-w-7xl px-4 xl:px-8">
                <TrustStrip badges={channel.trustBadges} />
              </div>
            </div>
            <Header channel={channel} categories={categories} />
            <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 pb-20 sm:pb-6 xl:px-8">{children}</main>
            <Footer customerCarePhone={channel.customerCarePhone} socialLinks={channel.socialLinks} />
            <QuickViewModal />
            <ToastHost />
            <WhatsappWidget storeName={channel.name} logoUrl={channel.logoUrl} customerCarePhone={channel.customerCarePhone} />
            <MobileBottomNav customerCarePhone={channel.customerCarePhone} />
            <RouteTracker />
          </CartProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
