import type { GwRow } from "@/lib/league";
import { num } from "@/lib/format";

/** Points per gameweek as bars, with the FPL average as a line. Right-to-left. */
export function PointsChart({ rows, averages, color }: { rows: GwRow[]; averages: Record<number, number>; color: string }) {
  if (!rows.length) return null;
  const W = 420;
  const H = 170;
  const pad = { t: 16, b: 24, s: 8 };
  const max = Math.max(60, ...rows.map((r) => r.net), ...Object.values(averages));
  const n = rows.length;
  const slot = (W - pad.s * 2) / n;
  const bw = Math.min(26, slot * 0.62);
  const x = (i: number) => W - pad.s - slot * i - slot / 2;
  const y = (v: number) => pad.t + (1 - Math.max(0, v) / max) * (H - pad.t - pad.b);
  const best = Math.max(...rows.map((r) => r.net));
  const avgPts = rows.map((r, i) => (averages[r.event] ? `${x(i)},${y(averages[r.event])}` : null)).filter(Boolean).join(" ");

  return (
    <figure>
      <svg viewBox={`0 0 ${W} ${H}`} className="mx-auto h-auto w-full max-w-2xl" role="img" aria-label="النقاط في كل جولة مقارنة بمتوسط الفانتازي">
        {rows.map((r, i) => (
          <g key={r.event}>
            <rect
              x={x(i) - bw / 2}
              y={y(r.net)}
              width={bw}
              height={Math.max(2, H - pad.b - y(r.net))}
              rx="4"
              fill={color}
              opacity={r.net === best ? 1 : 0.55}
            />
            {r.net === best ? (
              <text x={x(i)} y={y(r.net) - 5} textAnchor="middle" fontSize="12" fontWeight="700" fill="#eef1f6">
                {num(r.net)}
              </text>
            ) : null}
            {n <= 20 || i % 2 === 0 ? (
              <text x={x(i)} y={H - 6} textAnchor="middle" fontSize="12" fill="#7f8aa0">
                {num(r.event)}
              </text>
            ) : null}
          </g>
        ))}
        {avgPts ? <polyline points={avgPts} fill="none" stroke="#eef1f6" strokeOpacity="0.55" strokeWidth="1.5" strokeDasharray="4 4" /> : null}
      </svg>
      <figcaption className="mt-2 flex items-center gap-4 text-xs text-mute">
        <span className="flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-sm" style={{ background: color }} /> نقاطه بعد الخصم
        </span>
        <span className="flex items-center gap-1.5">
          <span className="w-4 border-t border-dashed border-ink/60" /> متوسط كل لاعبي الفانتازي
        </span>
      </figcaption>
    </figure>
  );
}
