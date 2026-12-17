"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useCart } from "@/lib/cart";
import { formatTaka } from "@/lib/store";

// The header's cart button opens this slide-over panel instead of jumping
// straight to /checkout — same "navbar → drawer" flow as Relief Care's own
// CartDrawer, trimmed to what this channel actually has today (no
// cart-suggestions row, no spend-more rewards yet — those come back once
// their own admin config exists for this channel).
export function CartDrawer({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { items, subtotal, setQuantity, remove } = useCart();
  const router = useRouter();
  // Lets any component (ComboBuilder's/QuizFlow's "এখনই কিনুন") open this
  // drawer without needing a prop path back up to Header, which owns `open`
  // for the normal cart-button click — fired via a plain window event
  // instead, same idiom as the quick-view modal's own event.
  const [eventOpen, setEventOpen] = useState(false);
  const isOpen = open || eventOpen;

  useEffect(() => {
    function onOpenCart() {
      setEventOpen(true);
    }
    window.addEventListener("obm-open-cart", onOpenCart);
    return () => window.removeEventListener("obm-open-cart", onOpenCart);
  }, []);

  function close() {
    setEventOpen(false);
    onClose();
  }

  function goToCheckout() {
    close();
    router.push("/checkout");
  }

  return (
    <>
      <div
        onClick={close}
        aria-hidden
        className={`fixed inset-0 z-[70] bg-black/50 transition-opacity ${isOpen ? "opacity-100" : "pointer-events-none opacity-0"}`}
      />
      <aside
        aria-label="কার্ট"
        className={`fixed right-0 top-0 z-[80] flex h-full w-[min(380px,92%)] flex-col bg-surface shadow-2xl transition-transform duration-300 ease-out ${isOpen ? "translate-x-0" : "translate-x-full"}`}
      >
        <div className="flex items-center justify-between border-b border-line px-4 py-3.5">
          <b className="font-display text-lg text-ink">আপনার কার্ট</b>
          <button
            type="button"
            onClick={close}
            aria-label="কার্ট বন্ধ করুন"
            className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-bg text-lg text-ink"
          >
            ×
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-4 py-3.5">
          {items.length === 0 ? (
            <p className="py-8 text-center text-sm text-muted">আপনার কার্ট খালি।</p>
          ) : (
            <div className="flex flex-col gap-3">
              {items.map((item) => (
                <div key={`${item.productId}-${item.variantId ?? ""}`} className="flex gap-2.5">
                  <span className="relative block h-16 w-16 shrink-0 overflow-hidden rounded-lg bg-amber/10">
                    {item.image ? (
                      // eslint-disable-next-line @next/next/no-img-element -- admin-uploaded product image
                      <img src={item.image} alt={item.name} className="h-full w-full object-cover" />
                    ) : (
                      <span className="grid h-full w-full place-items-center text-lg font-bold text-amber">
                        {item.name.charAt(0)}
                      </span>
                    )}
                  </span>
                  <div className="flex min-w-0 flex-1 flex-col gap-1">
                    <span className="line-clamp-2 text-sm font-semibold leading-snug text-ink">{item.name}</span>
                    {item.variantLabel && <span className="text-xs text-muted">{item.variantLabel}</span>}
                    <div className="flex items-center justify-between gap-2">
                      <b className="num font-display text-sm font-bold text-amber">{formatTaka(item.price)}</b>
                      <div className="flex items-center gap-1 rounded-full border border-line">
                        <button
                          type="button"
                          onClick={() => setQuantity(item.productId, item.quantity - 1, item.variantId)}
                          className="grid h-7 w-7 place-items-center text-ink"
                          aria-label="কমান"
                        >
                          −
                        </button>
                        <span className="num w-5 text-center text-sm font-semibold text-ink">{item.quantity}</span>
                        <button
                          type="button"
                          onClick={() => setQuantity(item.productId, item.quantity + 1, item.variantId)}
                          className="grid h-7 w-7 place-items-center text-ink"
                          aria-label="বাড়ান"
                        >
                          +
                        </button>
                      </div>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => remove(item.productId, item.variantId)}
                    aria-label="বাদ দিন"
                    className="grid h-7 w-7 shrink-0 place-items-center self-start text-muted"
                  >
                    ×
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {items.length > 0 && (
          <div className="border-t border-line px-4 py-3.5">
            <div className="mb-3 flex items-center justify-between">
              <span className="text-sm text-muted">মোট</span>
              <b className="num font-display text-lg text-ink">{formatTaka(subtotal)}</b>
            </div>
            <button
              type="button"
              onClick={goToCheckout}
              className="w-full rounded-full bg-amber py-3 text-center text-sm font-semibold text-[var(--cta-text)]"
            >
              চেকআউট করুন
            </button>
          </div>
        )}
      </aside>
    </>
  );
}
