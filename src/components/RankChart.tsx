import type { Manager } from "@/lib/league";
import { num } from "@/lib/format";

/** League position after each gameweek. Drawn right-to-left: week 1 on the right. */
export function RankChart({ managers, highlight }: { managers: Manager[]; highlight?: number }) {
  const weeks = Math.max(0, ...managers.map((m) => m.history.length));
  const n = managers.length;
  if (weeks < 2 || n < 2) return null;
  const W = 420;
  const H = 36 + n * 30;
  const padR = 18;
  const padL = 84;
  const padY = 22;
  const x = (ev: number) => W - padR - ((ev - 1) / (weeks - 1)) * (W - padR - padL);
  const y = (rank: number) => padY + ((rank - 1) / (n - 1)) * (H - padY * 2);

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="mx-auto h-auto w-full max-w-2xl" role="img" aria-label="مسار الترتيب في الدوري بعد كل جولة">
      {Array.from({ length: weeks }, (_, i) => i + 1).map((ev) => (
        <g key={ev}>
          <line x1={x(ev)} x2={x(ev)} y1={padY - 8} y2={H - padY + 8} stroke="rgb(255 255 255 / 0.05)" />
          {ev === 1 || ev === weeks || ev % 5 === 0 ? (
            <text x={x(ev)} y={H - 2} textAnchor="middle" fontSize="12" fill="#7f8aa0">
              {num(ev)}
            </text>
          ) : null}
        </g>
      ))}
      {managers.map((m) => {
        const pts = m.history.map((h) => `${x(h.event)},${y(h.leagueRank)}`).join(" ");
        const dim = highlight !== undefined && highlight !== m.entry;
        const last = m.history.at(-1);
        return (
          <g key={m.entry} opacity={dim ? 0.18 : 1}>
            <polyline points={pts} fill="none" stroke={m.color} strokeWidth={dim ? 2 : 3} strokeLinejoin="round" strokeLinecap="round" />
            {last ? (
              <>
                <circle cx={x(last.event)} cy={y(last.leagueRank)} r="5" fill={m.color} />
                <text x={x(last.event) - 10} y={y(last.leagueRank) + 4} fontSize="13" fill="#eef1f6" textAnchor="start" direction="rtl" fontWeight="600">
                  {m.short}
                </text>
              </>
            ) : null}
          </g>
        );
      })}
    </svg>
  );
}
