import Image from "next/image";

import { initials } from "@/lib/format";

const SIZES = { sm: 32, md: 40, lg: 56, xl: 88 } as const;

export function Avatar({
  name,
  photo,
  color,
  size = "md",
  ring = false,
}: {
  name: string;
  photo?: string | null;
  color: string;
  size?: keyof typeof SIZES;
  ring?: boolean;
}) {
  const px = SIZES[size];
  return (
    <span
      className="relative inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full font-semibold text-night"
      style={{
        width: px,
        height: px,
        background: color,
        fontSize: px * 0.36,
        boxShadow: ring ? `0 0 0 2px var(--color-night), 0 0 0 4px ${color}` : undefined,
      }}
      aria-hidden="true"
    >
      {photo ? (
        <Image src={photo} alt="" fill sizes={`${px}px`} className="object-cover" />
      ) : (
        <span className="leading-none">{initials(name)}</span>
      )}
    </span>
  );
}
