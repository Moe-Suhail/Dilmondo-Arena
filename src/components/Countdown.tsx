"use client";

import { useEffect, useState } from "react";

const nf = new Intl.NumberFormat("ar-EG", { minimumIntegerDigits: 2 });

function parts(ms: number) {
  const s = Math.max(0, Math.floor(ms / 1000));
  return { d: Math.floor(s / 86400), h: Math.floor((s % 86400) / 3600), m: Math.floor((s % 3600) / 60), s: s % 60 };
}

export function Countdown({ to }: { to: string }) {
  const target = new Date(to).getTime();
  const [now, setNow] = useState<number | null>(null);

  useEffect(() => {
    const tick = () => setNow(Date.now());
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, []);

  const p = parts(target - (now ?? target));
  const cells = [
    { v: p.d, l: "يوم" },
    { v: p.h, l: "ساعة" },
    { v: p.m, l: "دقيقة" },
    { v: p.s, l: "ثانية" },
  ];
  return (
    <div className="grid grid-cols-4 gap-2" role="timer" aria-live="off">
      {cells.map((c) => (
        <div key={c.l} className="rounded-xl bg-night/60 px-1 py-2 text-center">
          <div className="font-display text-2xl font-semibold tnum" suppressHydrationWarning>
            {now === null ? "––" : nf.format(c.v)}
          </div>
          <div className="text-[11px] text-mute">{c.l}</div>
        </div>
      ))}
    </div>
  );
}
