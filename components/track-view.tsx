"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { trackProductView } from "@/lib/track";

// Reports a real PRODUCT_VIEW to the admin's own analytics (see
// RouteTracker, which deliberately skips firing a plain page view on this
// same path so the two don't double-count it). Renders nothing itself.
export function TrackView({ productId }: { productId: string }) {
  const pathname = usePathname();

  useEffect(() => {
    trackProductView(pathname, productId);
  }, [pathname, productId]);

  return null;
}
