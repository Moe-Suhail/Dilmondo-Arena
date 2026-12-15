"use client";

import { useState } from "react";
import { Avatar } from "@/components/Avatar";
import { num } from "@/lib/format";

export interface RaceRow {
  entry: number;
  short: string;
  teamName: string;
  color: string;
  photo: string | null;
  rank: number;
  path: Array<{ event: number; rank: number }>;
}

const W = 420;
const BAND = 46;
const PAD_T = 10;
const PAD_B = 30;
const PAD_R = 30; // rank numbers
const PAD_L = 30; // room for the avatar sitting on the latest week

/** Bump curve: flat into each week, so a change of place reads as a clean swap. */
function curve(points: Array<[number, number]>) {
  return points
    .map(([x, y], i) => {
      if (i === 0) return `M${x},${y}`;
      const [px, py] = points[i - 1];
      const mx = (px + x) / 2;
      return `C${mx},${py} ${mx},${y} ${x},${y}`;
    })
    .join(" ");
}

function story(row: RaceRow) {
  const p = row.path;
  const best = Math.min(...p.map((s) => s.rank));
  const top = p.filter((s) => s.rank === 1).length;
  let jump = 0;
  let jumpAt = 0;
  for (let i = 1; i < p.length; i++) {
    const d = p[i - 1].rank - p[i].rank;
    if (d > jump) [jump, jumpAt] = [d, p[i].event];
  }
  const back = p.at(-4) ?? p[0];
  const trend = back.rank - row.rank;
  return { best, top, jump, jumpAt, trend };
}

export function RankRace({ rows, initial }: { rows: RaceRow[]; initial: number }) {
  const [picked, setPicked] = useState(initial);
  const n = rows.length;
  const weeks = Math.max(...rows.map((r) => r.path.length ? r.path.at(-1)!.event : 0));
  const first = Math.min(...rows.map((r) => r.path[0]?.event ?? 1));
  const H = PAD_T + n * BAND + PAD_B;
  const x = (ev: number) => W - PAD_R - ((ev - first) / Math.max(1, weeks - first)) * (W - PAD_R - PAD_L);
  const y = (rank: number) => PAD_T + (rank - 0.5) * BAND;
  const sel = rows.find((r) => r.entry === picked) ?? rows[0];
  const s = story(sel);
  const others = rows.filter((r) => r.entry !== sel.entry);

  const trendText =
    s.trend > 0
      ? `آخر ٣ جولات طلع ${num(s.trend)} ${s.trend === 1 ? "مركز" : "مراكز"}`
      : s.trend < 0
        ? `آخر ٣ جولات نزل ${num(-s.trend)} ${s.trend === -1 ? "مركز" : "مراكز"}`
        : "آخر ٣ جولات ثابت في مكانه";

  return (
    <div className="mx-auto max-w-xl">
      <div className="mb-3 grid gap-1" style={{ gridTemplateColumns: `repeat(${n}, minmax(0, 1fr))` }} role="group" aria-label="اختار مدرب">
        {rows.map((r) => {
          const on = r.entry === sel.entry;
          return (
            <button
              key={r.entry}
              type="button"
              aria-pressed={on}
              onClick={() => setPicked(r.entry)}
              className={`flex min-w-0 flex-col items-center gap-1 rounded-2xl px-0.5 py-2 transition-all ${on ? "bg-white/[0.08]" : "opacity-55 hover:opacity-90"}`}
            >
              <Avatar name={r.short} team={r.teamName} photo={r.photo} color={r.color} size="sm" ring={on} />
              <span className="max-w-full whitespace-nowrap text-[10px] font-semibold leading-none sm:text-[11px]" style={on ? { color: r.color } : undefined}>
                {r.short}
              </span>
            </button>
          );
        })}
      </div>

      <div className="relative">
        <svg viewBox={`0 0 ${W} ${H}`} className="block h-auto w-full" role="img" aria-label={`مسار ${sel.short} في الترتيب جولة بجولة`}>
          <defs>
            <filter id="race-glow" x="-20%" y="-50%" width="140%" height="200%">
              <feGaussianBlur stdDeviation="5" />
            </filter>
          </defs>

          {rows.map((_, i) => {
            const rank = i + 1;
            const fill = rank === 1 ? "rgb(242 193 78 / 0.10)" : rank === n ? "rgb(255 77 125 / 0.08)" : i % 2 ? "rgb(255 255 255 / 0.025)" : "transparent";
            return (
              <g key={rank}>
                <rect x={PAD_L - 20} y={PAD_T + i * BAND + 2} width={W - PAD_L + 20} height={BAND - 4} rx="10" fill={fill} />
                <text
                  x={W - 12}
                  y={y(rank) + 5}
                  textAnchor="middle"
                  fontSize="15"
                  fontWeight="800"
                  fill={rank === 1 ? "#f2c14e" : rank === n ? "#ff4d7d" : "#8d84ad"}
                  fontFamily="Alexandria Variable, sans-serif"
                >
                  {num(rank)}
                </text>
              </g>
            );
          })}

          {Array.from({ length: weeks - first + 1 }, (_, i) => first + i).map((ev) => (
            <text key={ev} x={x(ev)} y={H - 10} textAnchor="middle" fontSize="11" fill={ev === weeks ? "#f3f0ff" : "#6f6790"} fontWeight={ev === weeks ? 700 : 400}>
              {num(ev)}
            </text>
          ))}

          {others.map((r) => (
            <path
              key={r.entry}
              d={curve(r.path.map((p) => [x(p.event), y(p.rank)]))}
              fill="none"
              stroke={r.color}
              strokeWidth="2.5"
              strokeOpacity="0.22"
              strokeLinecap="round"
            />
          ))}

          <g key={sel.entry}>
            <path d={curve(sel.path.map((p) => [x(p.event), y(p.rank)]))} fill="none" stroke={sel.color} strokeWidth="9" strokeOpacity="0.45" filter="url(#race-glow)" />
            <path
              className="draw"
              pathLength={1}
              d={curve(sel.path.map((p) => [x(p.event), y(p.rank)]))}
              fill="none"
              stroke={sel.color}
              strokeWidth="5"
              strokeLinecap="round"
            />
            {sel.path.slice(0, -1).map((p, i) => (
              <g key={p.event} className="pop" style={{ ["--i" as string]: i, transformBox: "fill-box", transformOrigin: "center" }}>
                <circle cx={x(p.event)} cy={y(p.rank)} r="10.5" fill={sel.color} stroke="#120b2c" strokeWidth="2.5" />
                <text x={x(p.event)} y={y(p.rank) + 4} textAnchor="middle" fontSize="11.5" fontWeight="800" fill="#120b2c" fontFamily="Alexandria Variable, sans-serif">
                  {num(p.rank)}
                </text>
              </g>
            ))}
          </g>
        </svg>

        {rows.map((r) => {
          const last = r.path.at(-1);
          if (!last || r.entry === sel.entry) return null;
          return (
            <button
              key={r.entry}
              type="button"
              onClick={() => setPicked(r.entry)}
              aria-label={r.short}
              className="absolute -translate-x-1/2 -translate-y-1/2 opacity-70 transition-opacity hover:opacity-100"
              style={{ left: `${(x(last.event) / W) * 100}%`, top: `${(y(last.rank) / H) * 100}%` }}
            >
              <Avatar name={r.short} team={r.teamName} photo={r.photo} color={r.color} size="sm" />
            </button>
          );
        })}
        {(() => {
          const last = sel.path.at(-1)!;
          return (
            <span
              className="pop pointer-events-none absolute -translate-x-1/2 -translate-y-1/2"
              style={{ left: `${(x(last.event) / W) * 100}%`, top: `${(y(last.rank) / H) * 100}%`, ["--i" as string]: sel.path.length }}
            >
              <Avatar name={sel.short} team={sel.teamName} photo={sel.photo} color={sel.color} size="sm" ring />
            </span>
          );
        })()}
      </div>

      <div className="mt-3 grid grid-cols-4 gap-2 text-center">
        {[
          ["المركز هسي", num(sel.rank)],
          ["أحسن مركز", num(s.best)],
          ["جولات في الصدارة", num(s.top)],
          ["أكبر قفزة", s.jump ? num(s.jump) : "–"],
        ].map(([label, value]) => (
          <div key={label} className="rounded-2xl bg-white/[0.04] px-1 py-2.5">
            <div className="font-display text-xl font-extrabold leading-none tnum" style={{ color: sel.color }}>
              {value}
            </div>
            <div className="mt-1.5 text-[10.5px] leading-tight text-mute">{label}</div>
          </div>
        ))}
      </div>
      <p className="mt-3 text-sm text-soft">
        <span className="font-semibold text-ink">{sel.short}</span>: {trendText}
        {s.jump ? `، وأكبر قفزة ليه كانت في الجولة\u00a0${num(s.jumpAt)}.` : "."}
      </p>
    </div>
  );
}
