import Link from "next/link";
import { CalendarDays, ChevronLeft, Crown, Flame, Lightbulb, TrendingUp } from "lucide-react";
import { Trophy } from "@/components/Trophy";

import { Badge, PlayerPhoto } from "@/components/Art";
import { Avatar } from "@/components/Avatar";
import { Countdown } from "@/components/Countdown";
import { CountUp } from "@/components/CountUp";
import { GwBadge } from "@/components/GwBadge";
import { LocalTime } from "@/components/LocalTime";
import { Movement } from "@/components/Movement";
import { ShareButton } from "@/components/ShareButton";
import { SectionTitle } from "@/components/ui";
import { chipName, gwLabel, num, teamAr } from "@/lib/format";
import { captaincy, form } from "@/lib/insights";
import { getGameweek, getLeagueState, type LeagueState } from "@/lib/league";
import { breakingNews, gwHighlights, headline, isTied, roastTag, whatsappText } from "@/lib/stories";
import { Breaking, Confetti } from "@/components/Hype";
import { Cover } from "@/components/Cover";

function vars(i: number) {
  return { "--i": i } as React.CSSProperties;
}

function Ticker({ state, eventId }: { state: LeagueState; eventId: number }) {
  const teams = new Map(state.bootstrap.teams.map((t) => [t.id, t]));
  const list = state.fixtures
    .filter((f) => f.event === eventId)
    .sort((a, b) => (a.kickoff_time ?? "").localeCompare(b.kickoff_time ?? ""));
  if (!list.length) return null;
  const item = (f: (typeof list)[number], k: string) => {
    const h = teams.get(f.team_h);
    const a = teams.get(f.team_a);
    const started = Boolean(f.started);
    const live = started && !(f.finished || f.finished_provisional);
    return (
      <li key={k} className="flex shrink-0 items-center gap-2 rounded-full bg-white/[0.06] py-1.5 pe-2 ps-3 text-sm">
        <Badge code={h?.code ?? 0} short={h?.short_name ?? ""} size={22} />
        <span className="font-medium">{h?.short_name}</span>
        <span className={`rounded-full px-2 font-display text-xs font-semibold tnum ${live ? "bg-live text-white" : "bg-night/70"}`}>
          {started ? (
            `${num(f.team_h_score ?? 0)} - ${num(f.team_a_score ?? 0)}`
          ) : f.kickoff_time ? (
            <LocalTime iso={f.kickoff_time} options={{ weekday: "short", hour: "numeric", minute: "2-digit" }} />
          ) : (
            "–"
          )}
        </span>
        <span className="font-medium">{a?.short_name}</span>
        <Badge code={a?.code ?? 0} short={a?.short_name ?? ""} size={22} />
      </li>
    );
  };
  return (
    <Link href={`/fixtures/${eventId}`} className="ticker block overflow-hidden" aria-label={`مباريات ${gwLabel(eventId)}`}>
      <ul className="ticker-track gap-2 py-1" dir="ltr">
        {list.map((f) => item(f, `a${f.id}`))}
        {list.map((f) => item(f, `b${f.id}`))}
      </ul>
    </Link>
  );
}

export default async function Home() {
  const state = await getLeagueState();

  if (!state.current) {
    return (
      <div className="space-y-8">
        <Cover />
        <section className="card rise p-5 sm:p-7">
          <p className="font-display text-sm font-semibold text-gold-soft">{state.leagueName}</p>
          <h1 className="mt-2 font-display text-3xl font-bold">موسم {state.season} على الأبواب</h1>
          <p className="mt-2 text-soft">
            {state.managers.length ? `${num(state.managers.length)} في الدوري حتى الآن. ` : ""}
            الترتيب والنقاط تظهر هنا من أول جولة.
          </p>
          {state.next ? (
            <div className="mt-5">
              <p className="mb-2 text-sm text-mute">
                آخر موعد لتشكيلة {gwLabel(state.next.id)}:{" "}
                <LocalTime
                  iso={state.next.deadline}
                  options={{ weekday: "long", day: "numeric", month: "long", hour: "numeric", minute: "2-digit" }}
                />
              </p>
              <Countdown to={state.next.deadline} />
            </div>
          ) : null}
        </section>
        <section>
          <SectionTitle title="المشاركون" />
          <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            {state.managers.map((m, i) => (
              <li key={m.entry} className="card rise flex items-center gap-3 p-3" style={vars(i)}>
                <Avatar name={m.name} team={m.teamName} photo={m.photo} color={m.color} size="md" />
                <span className="min-w-0">
                  <span className="block font-semibold leading-tight">{m.short}</span>
                  <bdi className="block truncate text-xs text-mute">{m.teamName}</bdi>
                </span>
              </li>
            ))}
          </ul>
        </section>
      </div>
    );
  }

  const gw = await getGameweek(state, state.current.id);
  const [leader, second] = state.managers;
  const leaderEntry = gw?.entries.find((e) => e.manager.entry === leader?.entry);
  const highlights = gw ? gwHighlights(gw) : [];
  const caps = gw ? captaincy(gw) : [];
  const hot = form(state, 3);
  const maxTotal = leader?.total ?? 1;
  const minTotal = state.managers.at(-1)?.total ?? 0;
  const floor = Math.max(0, minTotal - Math.max(20, (maxTotal - minTotal) * 0.35));
  const chipsThisWeek = gw?.entries.filter((e) => e.chip) ?? [];
  const live = state.current.state === "live";
  const tickerEvent = live || !state.next ? state.current.id : state.next.id;

  return (
    <div className="space-y-9">
      <Cover />
      {/* Leader */}
      {leader ? (
        <section aria-labelledby="leader" className="hero sheen rise relative overflow-hidden rounded-[28px]">
          <div
            aria-hidden="true"
            className="absolute inset-0"
            style={{
              background: `radial-gradient(90% 60% at 100% 0%, ${leader.color}55, transparent 60%), radial-gradient(70% 60% at 0% 40%, rgb(140 60 255 / 0.35), transparent 70%), linear-gradient(160deg, #2a1660, #150b33 60%, #0f0826)`,
            }}
          />
          <div aria-hidden="true" className="hero-beams" />
          <Confetti />

          <div className="relative p-4 sm:p-7">
            <div className="glass mx-auto flex w-fit max-w-full flex-wrap items-center justify-center gap-x-3 gap-y-1 rounded-full px-3 py-1.5 text-[13px] sm:text-sm">
              <span className="flex items-center gap-1.5 font-display font-semibold text-gold-soft">
                <Trophy size={18} />
                {state.leagueName}
              </span>
              <span className="text-soft">{gwLabel(state.current.id)}</span>
              <GwBadge state={state.current.state} />
            </div>

            <div className="relative mt-3 min-h-[21rem] sm:min-h-[20rem]">
              {leaderEntry?.captain ? (
                <div aria-hidden="true" className="pointer-events-none absolute bottom-0 left-[-12%] h-[105%] w-[78%] sm:left-0 sm:h-full sm:w-[50%]">
                  <PlayerPhoto
                    code={leaderEntry.captain.code}
                    eager
                    hd
                    className="h-full w-full object-contain object-bottom [mask-image:linear-gradient(to_top,transparent,black_22%)]"
                  />
                </div>
              ) : null}

              <div className="relative me-auto flex w-[60%] flex-col items-start sm:w-[50%]">
                <div className="flex w-full items-center gap-3">
                  <span className="glow-ring shrink-0 rounded-full" style={{ "--c": leader.color } as React.CSSProperties}>
                    <Avatar name={leader.name} team={leader.teamName} photo={leader.photo} color={leader.color} size="lg" ring />
                  </span>
                  <div className="min-w-0">
                    <p className="flex items-center gap-1 text-[13px] font-semibold text-gold">
                      <Crown className="h-4 w-4" aria-hidden="true" />
                      {state.seasonEnded ? "بطل الموسم" : "في الصدارة"}
                    </p>
                    <h1 id="leader" className="font-display text-[2rem] font-extrabold leading-none sm:text-5xl">
                      {leader.short}
                    </h1>
                    <bdi className="mt-1 block truncate text-[13px] text-soft">{leader.teamName}</bdi>
                  </div>
                </div>

                <div className="glass relative mt-4 flex items-end gap-2 rounded-2xl px-4 pb-3 pt-2">
                  <span className="twinkles" aria-hidden="true">
                    <span className="spark" style={{ top: "-6px", insetInlineEnd: "18%" }} />
                    <span className="spark" style={{ bottom: "30%", insetInlineEnd: "-5px", animationDelay: "1.1s" }} />
                    <span className="spark" style={{ top: "20%", insetInlineStart: "-4px", animationDelay: "2s" }} />
                  </span>
                  <CountUp value={leader.total} className="font-display text-5xl font-extrabold leading-none tnum text-gradient-gold sm:text-6xl" />
                  <span className="pb-1 text-sm text-soft">نقطة</span>
                  <svg aria-hidden="true" viewBox="0 0 120 12" className="draw absolute -bottom-2 left-3 w-[70%]" fill="none">
                    <path d="M2 9C40 3 80 2 118 6" stroke="#f2c14e" strokeWidth="3" strokeLinecap="round" pathLength={1} />
                  </svg>
                </div>
              </div>

              <div className="glass reveal relative me-auto mt-5 w-[60%] rounded-2xl p-3 text-[13.5px] leading-6 sm:w-[55%]" style={vars(2)}>
                <p className="flex gap-2">
                  <Lightbulb className="mt-0.5 h-4 w-4 shrink-0 text-gold" aria-hidden="true" />
                  <span>{headline(state)}</span>
                </p>
              </div>
            </div>

            <ul className="mt-3 grid grid-cols-3 gap-2 text-center">
              <li className="glass reveal rounded-2xl px-1.5 py-2.5" style={vars(3)}>
                <CalendarDays className="mx-auto h-4 w-4 text-cyan" aria-hidden="true" />
                <p className="mt-1 font-display text-xl font-bold leading-none tnum">{num(leader.gwPoints)}</p>
                <p className="mt-1 text-[11px] text-mute">في الجولة</p>
              </li>
              <li className="glass reveal rounded-2xl px-1.5 py-2.5" style={vars(4)}>
                <TrendingUp className="mx-auto h-4 w-4 text-lime" aria-hidden="true" />
                <p className="mt-1 font-display text-xl font-bold leading-none text-lime tnum">{second ? num(leader.total - second.total) : "–"}</p>
                <p className="mt-1 text-[11px] text-mute">متقدم بيها</p>
              </li>
              <li className="glass reveal rounded-2xl px-1.5 py-2.5" style={vars(5)}>
                <span className="mx-auto flex h-4 w-4 items-center justify-center rounded-full bg-gold text-[10px] font-black text-night" aria-hidden="true">
                  C
                </span>
                <p className="mt-1 break-all text-[12px] font-semibold leading-4" dir="ltr">
                  {leaderEntry?.captain ? leaderEntry.captain.name : "–"}
                </p>
                <p className="text-[11px] text-mute">
                  كابتنه{leaderEntry?.captain && gw?.event.state !== "upcoming" ? ` · ${num(leaderEntry.captain.scored)}` : ""}
                </p>
              </li>
            </ul>
          </div>
        </section>
      ) : null}

      <Breaking items={breakingNews(state, gw)} />

      <Ticker state={state} eventId={tickerEvent} />

      {/* The race */}
      <section aria-labelledby="race">
        <SectionTitle title="سباق الصدارة" href="/table" linkText="الجدول الكامل" />
        <h2 id="race" className="sr-only">
          سباق الصدارة
        </h2>
        <ol className="card space-y-1 p-3 sm:p-4">
          {state.managers.map((m, i) => {
            const pct = 8 + ((m.total - floor) / Math.max(1, maxTotal - floor)) * 92;
            return (
              <li key={m.entry} className="rise" style={vars(i)}>
                <Link href={`/managers/${m.slug}`} className="block rounded-2xl px-1 py-2 transition-colors hover:bg-white/[0.04]">
                  <div className="flex items-center gap-2.5">
                    <span className="w-5 text-center font-display text-sm font-bold text-soft tnum">{num(m.rank)}</span>
                    <Movement value={m.movement} />
                    <span className="min-w-0 flex-1 leading-tight">
                      <span className="flex flex-wrap items-center gap-x-1.5 gap-y-0.5">
                        <span className="whitespace-nowrap font-semibold">{m.short}</span>
                        <span className={`chip shrink-0 px-1.5 py-0 text-[10px] ${isTied(m, state) ? "tie-chip" : "bg-white/[0.06] text-gold-soft"}`}>{roastTag(m, state)}</span>
                      </span>
                      <bdi className="block truncate text-[11px] text-mute">{m.teamName}</bdi>
                    </span>
                    <span className="text-xs text-mute tnum">
                      {m.gapToLeader ? `بفارق ${num(m.gapToLeader)}` : <span className="text-gold">القمة</span>}
                    </span>
                    <CountUp value={m.total} className="w-12 text-left font-display text-lg font-bold tnum" />
                  </div>
                  <div className="relative ms-[3.6rem] me-4 mt-1.5 h-8">
                    <div className="absolute inset-y-[14px] start-0 end-0 rounded-full bg-white/[0.06]" />
                    <div
                      className="grow-x absolute inset-y-[13px] start-0 rounded-full"
                      style={{ ...vars(i), width: `${pct}%`, background: `linear-gradient(270deg, ${m.color}33, ${m.color})` }}
                    />
                    <span className="pop absolute top-0" style={{ ...vars(i), insetInlineStart: `calc(${pct}% - 16px)` }}>
                      <Avatar name={m.name} team={m.teamName} photo={m.photo} color={m.color} size="sm" />
                    </span>
                  </div>
                </Link>
              </li>
            );
          })}
        </ol>
      </section>

      {/* This gameweek */}
      {gw && gw.entries.length ? (
        <section aria-labelledby="gw-title">
          <SectionTitle title={`${gwLabel(gw.event.id)} في لقطات`} href={`/gameweek/${gw.event.id}`} linkText="تفاصيل الجولة" />
          <h2 id="gw-title" className="sr-only">
            {gwLabel(gw.event.id)}
          </h2>

          <div className="grid gap-3 lg:grid-cols-[1.1fr_1.9fr]">
            {gw.topPlayer ? (
              <div className="card rise relative min-h-56 overflow-hidden p-4">
                <div
                  aria-hidden="true"
                  className="absolute inset-0"
                  style={{ background: "radial-gradient(90% 70% at 20% 100%, rgb(4 245 255 / 0.22), transparent 70%)" }}
                />
                <div aria-hidden="true" className="pointer-events-none absolute bottom-0 left-0 h-[92%]">
                  <PlayerPhoto hd code={gw.topPlayer.code} className="h-full w-auto object-contain" />
                </div>
                <div className="relative ms-0 w-1/2">
                  <p className="text-xs text-cyan">نجم الجولة في الدوري الإنجليزي</p>
                  <p className="mt-1 font-display text-xl font-bold">
                    <bdi>{gw.topPlayer.name}</bdi>
                  </p>
                  <p className="flex items-center gap-1.5 text-xs text-soft">
                    <Badge code={gw.topPlayer.teamCode} short={gw.topPlayer.team} size={18} />
                    {teamAr(gw.topPlayer.team)}
                  </p>
                  <p className="mt-3 font-display text-5xl font-extrabold text-cyan tnum">{num(gw.topPlayer.points)}</p>
                  <p className="text-xs text-mute">نقطة</p>
                </div>
              </div>
            ) : null}

            <div className="grid grid-cols-2 gap-3">
              {highlights.map((h, i) => (
                <div key={h.key} className="card rise p-4" style={vars(i + 1)}>
                  <p className="text-xs text-mute">{h.label}</p>
                  <div className="mt-2 flex items-center gap-2">
                    <Avatar name={h.manager.name} team={h.manager.teamName} photo={h.manager.photo} color={h.manager.color} size="sm" />
                    <span className="whitespace-nowrap font-semibold">{h.manager.short}</span>
                  </div>
                  <p
                    className={`mt-2 font-display text-3xl font-extrabold tnum ${
                      h.key === "best" || h.key === "captain" ? "text-lime" : h.key === "worst" ? "text-pink" : "text-cyan"
                    }`}
                  >
                    {h.value}
                  </p>
                  <p className="text-xs leading-5 text-soft">
                    <bdi>{h.note}</bdi>
                  </p>
                </div>
              ))}
            </div>
          </div>

          {caps.length ? (
            <div className="card mt-3 p-4">
              <h3 className="text-sm font-semibold text-soft">على مين راهنوا بالكابتن</h3>
              <ul className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3">
                {caps.map((c, i) => (
                  <li key={c.player.id} className="rise relative min-h-32 overflow-hidden rounded-2xl bg-night/60 p-3" style={vars(i)}>
                    <div aria-hidden="true" className="pointer-events-none absolute -bottom-1 left-0 h-24 opacity-90">
                      <PlayerPhoto code={c.player.code} className="h-full w-auto object-contain" />
                    </div>
                    <div className="relative w-[60%]">
                      <p className="truncate font-semibold">
                        <bdi>{c.player.name}</bdi>
                      </p>
                      <p className="font-display text-2xl font-bold tnum text-gold">
                        {live && !c.player.played ? "–" : num(c.player.scored)}
                      </p>
                      <div className="mt-1 flex -space-x-2 space-x-reverse">
                        {c.managers.map((m) => (
                          <span key={m.entry} title={m.short}>
                            <Avatar name={m.name} team={m.teamName} photo={m.photo} color={m.color} size="sm" ring />
                          </span>
                        ))}
                      </div>
                      <p className="mt-1 text-[11px] leading-4 text-mute">{c.managers.map((m) => m.short).join("، ")}</p>
                    </div>
                  </li>
                ))}
              </ul>
              {chipsThisWeek.length ? (
                <p className="mt-4 border-t border-line pt-3 text-sm text-soft">
                  {chipsThisWeek.map((e, i) => (
                    <span key={e.manager.entry}>
                      {i ? "، " : ""}
                      {e.manager.short} استخدم <span className="text-gold-soft">{chipName(e.chip)}</span>
                    </span>
                  ))}
                </p>
              ) : null}
            </div>
          ) : null}
        </section>
      ) : null}

      {/* Form */}
      {state.current.id >= 3 ? (
        <section aria-labelledby="form">
          <SectionTitle title="الأسخن في آخر ٣ جولات" />
          <h2 id="form" className="sr-only">
            الفورمة
          </h2>
          <ol tabIndex={0} className="scroll-x -mx-4 flex gap-3 px-4 pb-1">
            {hot.map((f, i) => (
              <li key={f.manager.entry} className="card rise w-40 shrink-0 p-3.5" style={vars(i)}>
                <div className="flex items-center justify-between">
                  <Avatar name={f.manager.name} team={f.manager.teamName} photo={f.manager.photo} color={f.manager.color} size="sm" />
                  {i === 0 ? (
                    <Flame className="h-5 w-5 text-[#ff8a3d]" aria-label="الأسخن" />
                  ) : (
                    <span className="text-xs text-mute tnum">{num(i + 1)}</span>
                  )}
                </div>
                <p className="mt-2 font-semibold leading-tight">{f.manager.short}</p>
                <p className="font-display text-2xl font-bold tnum">{num(f.points)}</p>
                <div className="mt-2 flex h-8 items-end gap-1" aria-hidden="true">
                  {f.weeks.map((w, k) => (
                    <span
                      key={w.event}
                      className="flex-1 rounded-sm"
                      style={{ height: `${Math.max(12, Math.min(100, (w.net / 90) * 100))}%`, background: f.manager.color, opacity: 0.6 + k * 0.2 }}
                    />
                  ))}
                </div>
              </li>
            ))}
          </ol>
        </section>
      ) : null}

      {/* Next deadline */}
      {state.next && !live ? (
        <section aria-labelledby="deadline" className="card p-5">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h2 id="deadline" className="font-display text-lg font-semibold">
                آخر موعد لتشكيلة {gwLabel(state.next.id)}
              </h2>
              <p className="text-sm text-mute">
                <LocalTime
                  iso={state.next.deadline}
                  options={{ weekday: "long", day: "numeric", month: "long", hour: "numeric", minute: "2-digit" }}
                />
              </p>
            </div>
            <Link href="/fixtures" className="inline-flex shrink-0 items-center text-sm font-medium text-lime">
              المباريات
              <ChevronLeft className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
          <div className="mt-4">
            <Countdown to={state.next.deadline} />
          </div>
        </section>
      ) : null}

      <section className="flex flex-col items-center gap-3 pt-2 text-center">
        <div className="flex flex-wrap justify-center gap-2">
          <ShareButton text={whatsappText(state, gw)} />
          <Link
            href="/compare"
            className="inline-flex h-11 items-center rounded-full border border-line-strong px-5 text-sm font-semibold text-ink"
          >
            قارن بين اثنين
          </Link>
        </div>
        <p className="max-w-md text-xs leading-6 text-mute">
          البيانات من موقع الفانتازي الرسمي وتتحدث كل دقيقة تقريباً.
          {live ? " النقاط الحية قد تتغير بعد احتساب البونص والتبديلات التلقائية." : ""}
        </p>
      </section>
    </div>
  );
}

export function generateMetadata() {
  return { title: { absolute: "ديلموندو · دوري العائلة في الفانتازي" } };
}
