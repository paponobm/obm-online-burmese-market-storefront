"use client";

import { useEffect, useState } from "react";

function timeLeft(endsAt: string): { d: number; h: number; m: number; s: number } | null {
  const diff = new Date(endsAt).getTime() - Date.now();
  if (!Number.isFinite(diff) || diff <= 0) return null;
  const totalSeconds = Math.floor(diff / 1000);
  return {
    d: Math.floor(totalSeconds / 86400),
    h: Math.floor((totalSeconds % 86400) / 3600),
    m: Math.floor((totalSeconds % 3600) / 60),
    s: totalSeconds % 60,
  };
}

const pad = (n: number) => String(n).padStart(2, "0");

// Ticks client-side from the admin-set deadline (Settings → Flash Sale) —
// never shows once it's passed, so a stale/unmaintained countdown doesn't
// linger at 00:00:00.
export function FlashCountdown({ endsAt }: { endsAt: string }) {
  // Starts null on both server and client — computing the real value during
  // SSR would bake in that instant's seconds, which almost never matches by
  // the time the client hydrates a moment later (a classic clock/countdown
  // hydration mismatch). Filling it in from useEffect, after mount, avoids
  // that entirely at the cost of one tick's delay before it first appears.
  const [left, setLeft] = useState<{ d: number; h: number; m: number; s: number } | null>(null);

  useEffect(() => {
    setLeft(timeLeft(endsAt));
    const id = setInterval(() => setLeft(timeLeft(endsAt)), 1000);
    return () => clearInterval(id);
  }, [endsAt]);

  if (!left) return null;

  const units: [string, number][] = [
    ["দিন", left.d],
    ["ঘণ্টা", left.h],
    ["মিনিট", left.m],
    ["সেকেন্ড", left.s],
  ];

  return (
    <div className="flex items-start gap-2 font-mono">
      {units.map(([label, value]) => (
        <div key={label} className="flex flex-col items-center gap-1">
          <span className="rounded-md bg-danger px-3 py-1.5 text-lg font-bold text-white">{pad(value)}</span>
          <span className="text-xs font-semibold text-danger">{label}</span>
        </div>
      ))}
    </div>
  );
}
