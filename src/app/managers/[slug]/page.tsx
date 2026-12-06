import Link from "next/link";
import { notFound } from "next/navigation";

import { Avatar } from "@/components/Avatar";
import { Pitch } from "@/components/Pitch";
import { PointsChart } from "@/components/PointsChart";
import { RankChart } from "@/components/RankChart";
import { SectionTitle, Stat } from "@/components/ui";
import { PAST_SEASONS } from "@/data/seasons";
import { chipName, compactRank, gwLabel, num, weeks } from "@/lib/format";
import { findManager, getGameweek, getLeagueState } from "@/lib/league";
import { managerVerdict } from "@/lib/stories";


export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const state = await getLeagueState();
  const m = findManager(state, slug);
  return { title: m ? m.short : "مدير" };
}

export default async function ManagerPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const state = await getLeagueState();
  const m = findManager(state, slug);
  if (!m) notFound();

  const gw = state.current ? await getGameweek(state, state.current.id) : null;
  const mine = gw?.entries.find((e) => e.manager.entry === m.entry) ?? null;
  const averages = Object.fromEntries(state.bootstrap.events.map((e) => [e.id, e.average_entry_score]));
  const played = m.history;
  const best = [...played].sort((a, b) => b.net - a.net)[0];
  const worst = [...played].sort((a, b) => a.net - b.net)[0];
  const avg = played.length ? Math.round(played.reduce((s, h) => s + h.net, 0) / played.length) : 0;
  const hits = played.reduce((s, h) => s + h.cost, 0);
  const beatAvg = played.filter((h) => averages[h.event] && h.net > averages[h.event]).length;
  const dilmondoPast = PAST_SEASONS.map((s) => {
    const idx = s.rows.findIndex((r) => r.fplName.toLowerCase() === m.fplName.toLowerCase());
    return idx >= 0 ? { season: s.season, league: s.league, rank: idx + 1, total: s.rows[idx].total, size: s.rows.length } : null;
  }).filter(Boolean) as Array<{ season: string; league: string; rank: number; total: number; size: number }>;

  return (
    <div className="space-y-8">
      <section className="card relative overflow-hidden p-5 sm:p-7">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -left-20 -top-20 h-64 w-64 rounded-full opacity-25 blur-3xl"
          style={{ background: m.color }}
        />
        <div className="relative flex items-center gap-4">
          <Avatar name={m.name} team={m.teamName} photo={m.photo} color={m.color} size="xl" ring />
          <div className="min-w-0">
            <h1 className="font-display text-2xl font-bold leading-tight sm:text-3xl">{m.short}</h1>
            {m.name !== m.short ? <p className="text-sm text-soft">{m.name}</p> : null}
            {m.member?.nickname ? <p className="text-sm text-gold-soft">{m.member.nickname}</p> : null}
            <p className="truncate text-sm text-soft">
              <bdi>{m.teamName}</bdi>
            </p>
          </div>
        </div>
        <div className="relative mt-4 space-y-1 text-[15px] leading-7 text-ink/90">
          {managerVerdict(m, state).map((line) => (
            <p key={line}>{line}</p>
          ))}
        </div>
        <div className="relative mt-5 grid grid-cols-2 gap-2 sm:grid-cols-4">
          <Stat label="المركز" value={`${num(m.rank)} من ${num(state.managers.length)}`} note={m.gapToLeader ? `خلف المتصدر بـ${num(m.gapToLeader)}` : "المتصدر"} />
          <Stat label="المجموع" value={num(m.total)} note={state.current ? `بعد ${gwLabel(state.current.id)}` : undefined} />
          <Stat label="الترتيب العالمي" value={compactRank(m.overallRank)} note="من كل لاعبي الفانتازي" />
          <Stat label="فاز بجولات" value={num(m.gwWins)} note="أعلى نتيجة في الدوري" />
        </div>
      </section>

      {mine && mine.picks.length && gw ? (
        <section>
          <SectionTitle
            title={`تشكيلته في ${gwLabel(gw.event.id)}`}
            sub={
              <>
                {num(mine.net)} نقطة
                {mine.chip ? ` · ${chipName(mine.chip)}` : ""}
                {mine.cost ? ` · خصم ${num(mine.cost)}` : ""}
              </>
            }
            href={`/gameweek/${gw.event.id}`}
            linkText="الجولة"
          />
          <div className="card p-3 sm:p-4">
            <Pitch picks={mine.picks} live={gw.event.state === "live"} />
          </div>
        </section>
      ) : null}

      <section>
        <SectionTitle title="نقاطه جولة بجولة" />
        <div className="card p-4">
          <PointsChart rows={played} averages={averages} color={m.color} />
          <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4">
            <Stat label="أفضل جولة" value={best ? num(best.net) : "–"} note={best ? gwLabel(best.event) : undefined} />
            <Stat label="أسوأ جولة" value={worst ? num(worst.net) : "–"} note={worst ? gwLabel(worst.event) : undefined} />
            <Stat label="المعدل" value={num(avg)} note={`فوق المتوسط في ${weeks(beatAvg)}`} />
            <Stat label="خصم التبديلات" value={num(hits)} note="مجموع الموسم" />
          </div>
        </div>
      </section>

      <section>
        <SectionTitle title="مركزه في الدوري" />
        <div className="card p-3 sm:p-5">
          <RankChart managers={state.managers} highlight={m.entry} />
        </div>
      </section>

      <section>
        <SectionTitle title="الميزات" sub="الأدوات الخاصة اللي استخدمها، وكل نص موسم بتتجدد" />
        <div className="card p-4">
          {m.chips.length ? (
            <ul className="flex flex-wrap gap-2">
              {m.chips.map((c) => (
                <li key={`${c.name}-${c.event}`} className="chip h-8 bg-gold/10 px-3 text-sm text-gold-soft">
                  {chipName(c.name)} <span className="text-mute">· {gwLabel(c.event)}</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-mute">لم يستخدم أي شيب هذا الموسم.</p>
          )}
        </div>
      </section>

      {dilmondoPast.length || m.past.length ? (
        <section>
          <SectionTitle title="مواسمه السابقة" />
          <div className="grid gap-3 sm:grid-cols-2">
            {dilmondoPast.length ? (
              <div className="card p-4">
                <h3 className="text-sm font-semibold text-soft">في ديلموندو</h3>
                <ul className="mt-2 divide-y divide-line text-sm">
                  {dilmondoPast.map((p) => (
                    <li key={p.season} className="flex justify-between py-2">
                      <span>
                        {p.season} <span className="text-mute">· {p.league}</span>
                      </span>
                      <span className="tnum">
                        {p.rank === 1 ? <span className="text-gold">البطل</span> : `المركز ${num(p.rank)}`}
                        <span className="text-mute"> · {num(p.total)}</span>
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}
            {m.past.length ? (
              <div className="card p-4">
                <h3 className="text-sm font-semibold text-soft">مجموعه في الفانتازي</h3>
                <ul className="mt-2 divide-y divide-line text-sm">
                  {[...m.past].reverse().map((p) => (
                    <li key={p.season} className="flex justify-between py-2">
                      <span>{p.season}</span>
                      <span className="tnum">{num(p.total)}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}
          </div>
        </section>
      ) : null}

      <p className="text-center text-sm">
        <a
          href={`https://fantasy.premierleague.com/entry/${m.entry}/history`}
          target="_blank"
          rel="noopener noreferrer"
          className="font-medium text-gold"
        >
          فريقه على موقع الفانتازي
        </a>
        <span className="mx-2 text-mute">·</span>
        <Link href="/table" className="font-medium text-gold">
          الترتيب
        </Link>
      </p>
    </div>
  );
}
