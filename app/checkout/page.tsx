"use client";

import { useEffect, useState, type FormEvent } from "react";
import { useCart } from "@/lib/cart";
import { formatTaka, placeOrder, saveCheckoutLead } from "@/lib/store";

// Bangladeshi mobile: 11 digits starting 01.
const MOBILE_PATTERN = /^01\d{9}$/;

const field = "mt-1 w-full rounded border border-gray-300 bg-white px-3 py-2 text-sm outline-none focus:border-[#f15a24]";

export default function CheckoutPage() {
  const { items, subtotal, setQuantity, remove, clear } = useCart();
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [district, setDistrict] = useState("");
  const [note, setNote] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [confirmed, setConfirmed] = useState<string | null>(null);

  const fullAddress = address.trim() ? (district.trim() ? `${address.trim()}, ${district.trim()}` : address.trim()) : "";
  const phoneValid = MOBILE_PATTERN.test(phone.trim());

  // Keeps the checkout as an Incomplete lead as soon as a valid mobile number
  // is entered with products in the cart. Debounced so typing doesn't send
  // a request per keystroke.
  useEffect(() => {
    if (!phoneValid || items.length === 0) return;
    const timer = setTimeout(() => {
      saveCheckoutLead({
        customerPhone: phone.trim(),
        customerName: name.trim() || undefined,
        shippingAddress: fullAddress || undefined,
        items: items.map((i) => ({ productId: i.productId, quantity: i.quantity })),
      });
    }, 600);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- fullAddress derives from address and district
  }, [phone, name, address, district, items, phoneValid]);

  async function submit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    if (items.length === 0) {
      setError("আপনার কার্ট খালি।");
      return;
    }
    if (!phoneValid) {
      setError("সঠিক ১১ সংখ্যার মোবাইল নম্বর দিন।");
      return;
    }
    // Missing details still count as a checkout in progress: the lead is kept
    // for the admin to follow up, but no order is placed.
    if (!name.trim() || !address.trim() || !district.trim()) {
      await saveCheckoutLead({
        customerPhone: phone.trim(),
        customerName: name.trim() || undefined,
        shippingAddress: fullAddress || undefined,
        items: items.map((i) => ({ productId: i.productId, quantity: i.quantity })),
      });
      setError("অর্ডার সম্পন্ন করতে নাম, ঠিকানা ও জেলা লিখুন।");
      return;
    }
    setSubmitting(true);
    try {
      const order = await placeOrder({
        customerName: name,
        customerPhone: phone,
        shippingAddress: fullAddress,
        notes: note || undefined,
        items: items.map((i) => ({ productId: i.productId, quantity: i.quantity })),
      });
      clear();
      setConfirmed(order.orderNumber);
    } catch (err) {
      setError(err instanceof Error ? err.message : "অর্ডার সম্পন্ন হয়নি। আবার চেষ্টা করুন।");
    } finally {
      setSubmitting(false);
    }
  }

  if (confirmed) {
    return (
      <div className="mx-auto max-w-lg rounded-lg bg-white p-8 text-center shadow">
        <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-[#2e7d32] text-2xl text-white">
          ✓
        </div>
        <h1 className="text-xl font-bold">আপনার অর্ডার নিশ্চিত হয়েছে</h1>
        <p className="mt-2 text-gray-600">অর্ডার নম্বর: <span className="font-semibold">{confirmed}</span></p>
      </div>
    );
  }

  return (
    <form onSubmit={submit} noValidate className="grid gap-6 md:grid-cols-2">
      <section className="space-y-4 rounded-lg bg-white p-6 shadow-sm">
        <h1 className="text-center text-xl font-bold leading-snug text-gray-900">
          ক্যাশ অন ডেলিভারিতে অর্ডার করতে
          <br />
          আপনার তথ্য দিন
        </h1>
        <label className="block text-sm font-semibold">
          নাম <span className="text-red-600">*</span>
          <input required value={name} onChange={(e) => setName(e.target.value)} className={field} placeholder="নাম" />
        </label>
        <label className="block text-sm font-semibold">
          আপনার ফোন নম্বর <span className="text-red-600">*</span>
          <input required value={phone} onChange={(e) => setPhone(e.target.value)} className={field} placeholder="ফোন নম্বর" />
        </label>
        <label className="block text-sm font-semibold">
          ডেলিভারীর ঠিকানা <span className="text-red-600">*</span>
          <textarea required rows={3} value={address} onChange={(e) => setAddress(e.target.value)} className={field} placeholder="ডেলিভারীর সম্পূর্ণ ঠিকানা লিখুন" />
        </label>
        <label className="block text-sm font-semibold">
          জেলা <span className="text-red-600">*</span>
          <input required value={district} onChange={(e) => setDistrict(e.target.value)} className={field} placeholder="যেমন, ঢাকা" />
        </label>
        <label className="block text-sm font-semibold">
          স্পেশাল নোট (optional)
          <input value={note} onChange={(e) => setNote(e.target.value)} className={field} placeholder="স্পেশাল নোট" />
        </label>
      </section>

      <section className="space-y-4 rounded-lg bg-white p-6 shadow-sm">
        <div className="flex justify-between border-b pb-2 text-sm font-bold uppercase text-gray-500">
          <span>Product</span>
          <span>Subtotal</span>
        </div>
        {items.length === 0 && <p className="text-sm text-gray-500">আপনার কার্ট খালি।</p>}
        {items.map((item) => (
          <div key={item.productId} className="flex gap-3 border-b pb-3">
            <div className="h-16 w-16 shrink-0 overflow-hidden rounded bg-gray-100">
              {item.image && (
                // eslint-disable-next-line @next/next/no-img-element -- admin-uploaded product image
                <img src={item.image} alt={item.name} className="h-full w-full object-cover" />
              )}
            </div>
            <div className="flex-1 space-y-2">
              <p className="text-sm font-medium">{item.name}</p>
              <div className="flex items-center gap-2 text-sm">
                <button type="button" onClick={() => setQuantity(item.productId, item.quantity - 1)} className="rounded border px-2">−</button>
                <span>{item.quantity}</span>
                <button type="button" onClick={() => setQuantity(item.productId, item.quantity + 1)} className="rounded border px-2">+</button>
                <button type="button" onClick={() => remove(item.productId)} className="ml-auto text-red-600">Remove</button>
              </div>
            </div>
            <div className="text-sm font-semibold">{formatTaka(item.price * item.quantity)}</div>
          </div>
        ))}
        <div className="flex justify-between text-sm">
          <span>Subtotal</span>
          <span className="font-semibold">{formatTaka(subtotal)}</span>
        </div>
        {error && <p className="rounded bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>}
        <button
          type="submit"
          disabled={submitting || items.length === 0}
          className="w-full rounded bg-[#f15a24] px-4 py-3 font-bold text-white hover:opacity-90 disabled:opacity-50"
        >
          {submitting ? "অর্ডার হচ্ছে…" : "আপনার অর্ডার কনফার্ম করতে ক্লিক করুন"}
        </button>
        <p className="text-center text-sm text-red-600">উপরের বাটনে ক্লিক করলে আপনার অর্ডারটি সাথে সাথে কনফার্ম হয়ে যাবে !</p>
      </section>
    </form>
  );
}
