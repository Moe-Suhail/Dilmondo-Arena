import { Badge, PlayerPhoto } from "@/components/Art";
import { Avatar } from "@/components/Avatar";
import type { OwnedPlayer } from "@/lib/insights";
import { num } from "@/lib/format";

export function PlayerStrip({ items, live, emptyText }: { items: OwnedPlayer[]; live: boolean; emptyText: string }) {
  if (!items.length) return <p className="card p-4 text-sm text-mute">{emptyText}</p>;
  return (
    <ul tabIndex={0} className="scroll-x -mx-4 flex gap-3 px-4 pb-1">
      {items.map((o, i) => (
        <li
          key={o.player.id}
          className="card rise relative w-36 shrink-0 overflow-hidden"
          style={{ "--i": i } as React.CSSProperties}
        >
          <div className="relative h-28 bg-gradient-to-b from-white/[0.07] to-transparent">
            <div aria-hidden="true" className="absolute inset-x-0 bottom-0 flex h-full justify-center">
              <PlayerPhoto code={o.player.code} className="h-full w-auto object-contain" />
            </div>
            <span className="absolute end-2 top-2">
              <Badge code={o.player.teamCode} short={o.player.team} size={22} />
            </span>
            <span
              className={`absolute bottom-2 start-2 rounded-full px-2 font-display text-sm font-bold tnum ${
                live && !o.player.played ? "bg-white/20 text-ink" : "bg-lime text-night"
              }`}
            >
              {live && !o.player.played ? "–" : num(o.points)}
            </span>
          </div>
          <div className="p-2.5">
            <p className="truncate text-sm font-semibold">
              <bdi>{o.player.name}</bdi>
            </p>
            <div className="mt-1.5 flex flex-wrap gap-1">
              {o.owners.map((m) => (
                <span key={m.entry} className="relative" title={m.short}>
                  <Avatar name={m.name} team={m.teamName} photo={m.photo} color={m.color} size="sm" />
                  {o.captains.includes(m) ? (
                    <span className="absolute -bottom-1 -end-1 flex h-4 w-4 items-center justify-center rounded-full bg-gold text-[9px] font-black text-night">
                      C
                    </span>
                  ) : null}
                </span>
              ))}
            </div>
            <p className="mt-1 text-[11px] leading-4 text-mute">{o.owners.map((m) => m.short).join("، ")}</p>
          </div>
        </li>
      ))}
    </ul>
  );
}
