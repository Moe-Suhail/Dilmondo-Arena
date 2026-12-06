"use client";

import { useEffect, useRef, useState } from "react";

/** A plain <img> for CDN art that quietly swaps to a fallback if the CDN says no. */
export function RemoteImg({
  src,
  alt = "",
  className,
  fallback = null,
  width,
  height,
  eager = false,
}: {
  src: string;
  alt?: string;
  className?: string;
  fallback?: React.ReactNode;
  width?: number;
  height?: number;
  eager?: boolean;
}) {
  const [failed, setFailed] = useState(false);
  const ref = useRef<HTMLImageElement>(null);

  // The error can fire before React hydrates, so check once on mount as well.
  useEffect(() => {
    const img = ref.current;
    if (img && img.complete && img.naturalWidth === 0) setFailed(true);
  }, []);

  if (failed) return <>{fallback}</>;
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      ref={ref}
      src={src}
      alt={alt}
      width={width}
      height={height}
      className={className}
      loading={eager ? "eager" : "lazy"}
      decoding="async"
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
    />
  );
}
