"use client";

import { useSyncExternalStore } from "react";

const subscribe = () => () => {};

/** Dates render in the visitor's own time zone; the server sends Riyadh time as a first guess. */
export function LocalTime({
  iso,
  options,
  className,
}: {
  iso: string;
  options: Intl.DateTimeFormatOptions;
  className?: string;
}) {
  const local = useSyncExternalStore(
    subscribe,
    () => true,
    () => false,
  );
  const text = new Intl.DateTimeFormat("ar-EG", {
    ...options,
    timeZone: local ? undefined : "Asia/Riyadh",
  }).format(new Date(iso));
  return (
    <time dateTime={iso} className={className} suppressHydrationWarning>
      {text}
    </time>
  );
}
