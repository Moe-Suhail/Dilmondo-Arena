"use client";

import { useEffect, useRef, useState } from "react";

const nf = new Intl.NumberFormat("ar-EG");

/** Counts up to `value` the first time it scrolls into view. */
export function CountUp({ value, duration = 1100, className }: { value: number; duration?: number; className?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const [shown, setShown] = useState(value);
  const started = useRef(false);

  useEffect(() => {
    const el = ref.current;
    if (!el || started.current) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const io = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting || started.current) return;
      started.current = true;
      io.disconnect();
      const t0 = performance.now();
      const step = (t: number) => {
        const k = Math.min(1, (t - t0) / duration);
        const eased = 1 - Math.pow(1 - k, 3);
        setShown(Math.round(value * eased));
        if (k < 1) requestAnimationFrame(step);
      };
      setShown(0);
      requestAnimationFrame(step);
    });
    io.observe(el);
    return () => io.disconnect();
  }, [value, duration]);

  return (
    <span ref={ref} className={className}>
      <span aria-hidden="true">{nf.format(shown)}</span>
      <span className="sr-only">{nf.format(value)}</span>
    </span>
  );
}
