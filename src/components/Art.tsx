import { RemoteImg } from "@/components/RemoteImg";
import { badgeUrl, playerPhotoHdUrl, playerPhotoUrl, shirtUrl } from "@/lib/media";

export function Badge({ code, short, size = 28 }: { code: number; short: string; size?: number }) {
  return (
    <RemoteImg
      src={badgeUrl(code)}
      width={size}
      height={size}
      className="shrink-0 object-contain"
      fallback={
        <span
          className="inline-flex shrink-0 items-center justify-center rounded-full bg-white/10 text-[9px] font-bold"
          style={{ width: size, height: size }}
        >
          {short}
        </span>
      }
    />
  );
}

export function Shirt({ code, gk, short, size = 44 }: { code: number; gk?: boolean; short: string; size?: number }) {
  return (
    <RemoteImg
      src={shirtUrl(code, gk)}
      width={size}
      height={Math.round(size * 1.32)}
      className="drop-shadow-[0_4px_6px_rgba(0,0,0,0.45)]"
      fallback={
        <span
          className="inline-flex items-center justify-center rounded-xl bg-white text-[11px] font-bold text-night"
          style={{ width: size, height: size }}
        >
          {short}
        </span>
      }
    />
  );
}

export function PlayerPhoto({ code, className, eager, hd }: { code: number; className?: string; eager?: boolean; hd?: boolean }) {
  const small = <RemoteImg src={playerPhotoUrl(code)} width={220} height={280} className={className} eager={eager} />;
  if (!hd) return small;
  return <RemoteImg src={playerPhotoHdUrl(code)} width={500} height={500} className={className} eager={eager} fallback={small} />;
}
