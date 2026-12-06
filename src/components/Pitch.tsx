import { Shirt } from "@/components/Art";
import type { PickView } from "@/lib/league";
import { num } from "@/lib/format";

function Player({ p, live, i }: { p: PickView; live: boolean; i: number }) {
  const pending = live && !p.played;
  const benched = p.done && p.minutes === 0;
  const value = p.bench ? p.points : p.scored;
  return (
    <li className="pop flex w-[4.5rem] flex-col items-center text-center sm:w-20" style={{ "--i": i } as React.CSSProperties}>
      <span className={`relative ${benched ? "opacity-45 grayscale" : ""}`}>
        <Shirt code={p.teamCode} gk={p.position === 1} short={p.team} size={40} />
        {p.captain || p.vice ? (
          <span
            className={`absolute -right-2 -top-1 flex h-5 w-5 items-center justify-center rounded-full text-[10px] font-black shadow ${
              p.captain ? "bg-gold text-night" : "bg-white text-night"
            }`}
            aria-label={p.captain ? (p.multiplier === 3 ? "كابتن ثلاثي" : "كابتن") : "نائب الكابتن"}
          >
            {p.captain ? (p.multiplier === 3 ? "3C" : "C") : "V"}
          </span>
        ) : null}
      </span>
      <span className="mt-1 w-full truncate rounded-t-md bg-night/85 px-1 text-[11px] font-medium leading-5" dir="ltr">
        {p.name}
      </span>
      <span
        className={`w-full rounded-b-md px-1 text-[12px] font-bold leading-5 tnum ${
          pending
            ? "bg-white/15 text-soft"
            : value >= 10
              ? "bg-lime text-night"
              : value >= 5
                ? "bg-cyan text-night"
                : "bg-white text-night"
        }`}
      >
        {pending ? "–" : num(value)}
      </span>
    </li>
  );
}

export function Pitch({ picks, live }: { picks: PickView[]; live: boolean }) {
  const starters = picks.filter((p) => !p.bench);
  const bench = picks.filter((p) => p.bench);
  const rows = [1, 2, 3, 4].map((pos) => starters.filter((p) => p.position === pos));
  let i = 0;
  return (
    <div>
      <div className="pitch px-1 py-5">
        <div className="pitch-lines" aria-hidden="true">
          <span className="pitch-box top-0" />
          <span className="pitch-box bottom-0" />
        </div>
        <div className="relative flex min-h-[23rem] flex-col justify-between gap-3">
          {rows.map((row, r) =>
            row.length ? (
              <ul key={r} className="flex justify-center gap-1.5 sm:gap-4">
                {row.map((p) => (
                  <Player key={p.id} p={p} live={live} i={i++} />
                ))}
              </ul>
            ) : null,
          )}
        </div>
      </div>
      {bench.length ? (
        <div className="mt-2 rounded-2xl bg-white/[0.05] px-1 py-3">
          <p className="mb-2 text-center text-xs text-mute">الدكة</p>
          <ul className="flex justify-center gap-1.5 sm:gap-4">
            {bench.map((p) => (
              <Player key={p.id} p={p} live={live} i={i++} />
            ))}
          </ul>
        </div>
      ) : null}
    </div>
  );
}
