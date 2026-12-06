import type { PickView } from "@/lib/league";
import { num } from "@/lib/format";

function Player({ p, live }: { p: PickView; live: boolean }) {
  const pending = live && !p.played;
  return (
    <li className="flex w-[4.4rem] flex-col items-center text-center sm:w-20">
      <span className="relative">
        <span
          className={`flex h-9 w-9 items-center justify-center rounded-full text-[11px] font-bold ${
            p.bench ? "bg-white/15 text-ink" : "bg-ink text-night"
          }`}
          aria-hidden="true"
        >
          {p.team}
        </span>
        {p.captain || p.vice ? (
          <span
            className={`absolute -top-1 -left-1 flex h-4 w-4 items-center justify-center rounded-full text-[9px] font-bold ${
              p.captain ? "bg-gold text-night" : "bg-white/80 text-night"
            }`}
          >
            {p.captain ? "C" : "V"}
          </span>
        ) : null}
      </span>
      <span className="mt-1 w-full truncate rounded-t-md bg-night/80 px-1 text-[11px] leading-5" dir="ltr">
        {p.name}
      </span>
      <span
        className={`w-full rounded-b-md px-1 text-[11px] font-semibold leading-5 tnum ${
          pending ? "bg-white/10 text-soft" : "bg-gold/90 text-night"
        }`}
      >
        {pending ? "–" : num(p.bench ? p.points : p.scored)}
      </span>
    </li>
  );
}

export function Pitch({ picks, live }: { picks: PickView[]; live: boolean }) {
  const starters = picks.filter((p) => !p.bench);
  const bench = picks.filter((p) => p.bench);
  const rows = [1, 2, 3, 4].map((pos) => starters.filter((p) => p.position === pos));
  return (
    <div>
      <div className="pitch space-y-3 px-1 py-4">
        {rows.map((row, i) =>
          row.length ? (
            <ul key={i} className="flex justify-center gap-1 sm:gap-3">
              {row.map((p) => (
                <Player key={p.id} p={p} live={live} />
              ))}
            </ul>
          ) : null,
        )}
      </div>
      {bench.length ? (
        <div className="mt-2 rounded-2xl bg-white/[0.04] px-1 py-3">
          <p className="mb-2 text-center text-xs text-mute">الدكة</p>
          <ul className="flex justify-center gap-1 sm:gap-3">
            {bench.map((p) => (
              <Player key={p.id} p={p} live={live} />
            ))}
          </ul>
        </div>
      ) : null}
    </div>
  );
}
