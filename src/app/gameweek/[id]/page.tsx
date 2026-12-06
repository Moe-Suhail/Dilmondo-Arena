import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronDown, ChevronLeft, ChevronRight } from "lucide-react";

import { Avatar } from "@/components/Avatar";
import { GwBadge } from "@/components/GwBadge";
import { LocalTime } from "@/components/LocalTime";
import { PlayerStrip } from "@/components/FamilyPlayers";
import { Pitch } from "@/components/Pitch";
import { SectionTitle } from "@/components/ui";
import { differentials, familyOwnership } from "@/lib/insights";
import { chipName, gwLabel, num, players } from "@/lib/format";
import { getGameweek, getLeagueState } from "@/lib/league";
import { gwLine } from "@/lib/stories";


export async function generateMetadata({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return { title: gwLabel(Number(id)) };
}

export default async function GameweekPage({ params }: { params: Promise<{ id: string }> }) {
  const { id: raw } = await params;
  const id = Number(raw);
  const state = await getLeagueState();
  if (!Number.isInteger(id) || id < 1 || id > state.totalEvents) notFound();
  const gw = await getGameweek(state, id);
  if (!gw) notFound();

  const lastPlayable = state.current?.id ?? 1;
  const live = gw.event.state === "live";
  const weeks = Array.from({ length: lastPlayable }, (_, i) => lastPlayable - i);

  return (
    <div>
      <div className="mb-4 mt-2 flex items-center justify-between gap-2">
        <Link
          href={`/gameweek/${id - 1}`}
          aria-label="الجولة السابقة"
          className={`flex h-10 w-10 items-center justify-center rounded-full bg-white/5 ${id <= 1 ? "pointer-events-none opacity-30" : ""}`}
          aria-disabled={id <= 1}
        >
          <ChevronRight className="h-5 w-5" aria-hidden="true" />
        </Link>
        <div className="text-center">
          <h1 className="font-display text-2xl font-bold">{gwLabel(id)}</h1>
          <div className="mt-1 flex justify-center">
            <GwBadge state={gw.event.state} />
          </div>
        </div>
        <Link
          href={`/gameweek/${id + 1}`}
          aria-label="الجولة التالية"
          className={`flex h-10 w-10 items-center justify-center rounded-full bg-white/5 ${id >= state.totalEvents ? "pointer-events-none opacity-30" : ""}`}
          aria-disabled={id >= state.totalEvents}
        >
          <ChevronLeft className="h-5 w-5" aria-hidden="true" />
        </Link>
      </div>

      <nav aria-label="كل الجولات" className="scroll-x -mx-4 mb-5 px-4">
        <ul className="flex gap-1.5">
          {weeks.map((w) => (
            <li key={w}>
              <Link
                href={`/gameweek/${w}`}
                aria-current={w === id ? "page" : undefined}
                className={`flex h-9 min-w-9 items-center justify-center rounded-full px-2 text-sm font-medium tnum ${
                  w === id ? "bg-gold text-night" : "bg-white/5 text-soft"
                }`}
              >
                {num(w)}
              </Link>
            </li>
          ))}
        </ul>
      </nav>

      {gw.event.state === "upcoming" ? (
        <div className="card p-6 text-center">
          <p className="font-semibold">هذه الجولة لم تبدأ بعد.</p>
          <p className="mt-1 text-sm text-mute">
            آخر موعد للتشكيلة{" "}
            <LocalTime
              iso={gw.event.deadline}
              options={{ weekday: "long", day: "numeric", month: "long", hour: "numeric", minute: "2-digit" }}
            />
          </p>
          <Link href="/fixtures" className="mt-4 inline-block text-sm font-medium text-gold">
            مباريات الجولة
          </Link>
        </div>
      ) : (
        <>
          <dl className="mb-5 grid grid-cols-3 gap-2 text-center">
            <div className="rounded-2xl bg-white/[0.04] py-2.5">
              <dt className="text-xs text-mute">متوسط اللاعبين</dt>
              <dd className="font-display text-xl font-semibold tnum">{num(gw.event.average)}</dd>
            </div>
            <div className="rounded-2xl bg-white/[0.04] py-2.5">
              <dt className="text-xs text-mute">أعلى نتيجة في العالم</dt>
              <dd className="font-display text-xl font-semibold tnum">{num(gw.event.highest)}</dd>
            </div>
            <div className="rounded-2xl bg-white/[0.04] px-1 py-2.5">
              <dt className="text-xs text-mute">نجم الجولة</dt>
              <dd>
                {gw.topPlayer ? (
                  <>
                    <span className="block font-display text-xl font-semibold tnum">{num(gw.topPlayer.points)}</span>
                    <bdi className="block truncate text-xs text-soft">{gw.topPlayer.name}</bdi>
                  </>
                ) : (
                  <span className="font-display text-xl">–</span>
                )}
              </dd>
            </div>
          </dl>

          <ol className="space-y-2.5">
            {gw.entries.map((e) => (
              <li key={e.manager.entry} className="card overflow-hidden">
                <details className="group">
                  <summary className="flex cursor-pointer list-none items-center gap-3 p-3 sm:p-4 [&::-webkit-details-marker]:hidden">
                    <span className="w-5 text-center font-display font-semibold text-soft tnum">{num(e.rankInGw)}</span>
                    <Avatar name={e.manager.name} team={e.manager.teamName} photo={e.manager.photo} color={e.manager.color} size="md" />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate font-semibold">
                        {e.manager.short} <bdi className="text-xs font-normal text-mute">{e.manager.teamName}</bdi>
                      </span>
                      <span className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-mute">
                        {e.captain ? (
                          <span>
                            الكابتن <bdi className="text-soft">{e.captain.name}</bdi>{" "}
                            <span className="tnum text-soft">{num(e.captain.scored)}</span>
                          </span>
                        ) : null}
                        {e.chip ? <span className="chip bg-gold/15 text-gold-soft">{chipName(e.chip)}</span> : null}
                        {e.cost ? <span className="chip bg-down/15 text-[#ff9aa6]">خصم {num(e.cost)}</span> : null}
                        {live && e.yetToPlay ? <span>بقي {players(e.yetToPlay)}</span> : null}
                      </span>
                      {gwLine(e, gw) ? <span className="mt-1 block text-[13px] leading-5 text-gold-soft/90">{gwLine(e, gw)}</span> : null}
                    </span>
                    <span className="text-left">
                      <span className="block font-display text-2xl font-bold tnum">{num(e.net)}</span>
                    </span>
                    <ChevronDown className="h-4 w-4 shrink-0 text-mute transition-transform group-open:rotate-180" aria-hidden="true" />
                  </summary>
                  <div className="border-t border-line p-3 sm:p-4">
                    {e.picks.length ? (
                      <Pitch picks={e.picks} live={live} />
                    ) : (
                      <p className="py-6 text-center text-sm text-mute">تعذّر جلب تشكيلة هذه الجولة الآن.</p>
                    )}
                    <div className="mt-3 flex flex-wrap justify-between gap-2 text-xs text-mute">
                      <span>على الدكة: {num(e.benchPoints)}</span>
                      <span>
                        المجموع بعد الجولة: <span className="text-soft tnum">{num(e.manager.history.find((h) => h.event === id)?.total)}</span>
                      </span>
                      <Link href={`/managers/${e.manager.slug}`} className="font-medium text-gold">
                        صفحة {e.manager.short}
                      </Link>
                    </div>
                  </div>
                </details>
              </li>
            ))}
          </ol>

          {gw.entries.some((e) => e.picks.length) ? (
            <>
              <section className="mt-9">
                <SectionTitle title="الأكثر امتلاكاً في العائلة" sub="أساسي عند أكثر من واحد هذه الجولة" />
                <PlayerStrip
                  items={familyOwnership(gw).filter((o) => o.owners.length > 1).slice(0, 12)}
                  live={live}
                  emptyText="ولا لاعب مشترك بين اثنين هذه الجولة."
                />
              </section>
              <section className="mt-8">
                <SectionTitle title="ينفرد به واحد" sub="لاعبين ما عندهم إلا شخص واحد، وهم اللي يقلبون الجولة" />
                <PlayerStrip items={differentials(gw).slice(0, 12)} live={live} emptyText="كل الأساسيين مشتركين هذه الجولة." />
              </section>
            </>
          ) : null}
        </>
      )}
    </div>
  );
}
