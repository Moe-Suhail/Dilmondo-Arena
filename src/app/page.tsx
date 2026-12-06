import Link from "next/link";
import { ChevronLeft, Crown } from "lucide-react";

import { Avatar } from "@/components/Avatar";
import { Countdown } from "@/components/Countdown";
import { GwBadge } from "@/components/GwBadge";
import { LocalTime } from "@/components/LocalTime";
import { Movement } from "@/components/Movement";
import { ShareButton } from "@/components/ShareButton";
import { SectionTitle } from "@/components/ui";
import { chipName, gwLabel, num } from "@/lib/format";
import { getGameweek, getLeagueState } from "@/lib/league";
import { gwHighlights, headline, whatsappText } from "@/lib/stories";


export default async function Home() {
  const state = await getLeagueState();
  const gw = state.current ? await getGameweek(state, state.current.id) : null;
  const [leader, second] = state.managers;
  const highlights = gw ? gwHighlights(gw) : [];
  const maxTotal = leader?.total ?? 1;
  const minTotal = state.managers.at(-1)?.total ?? 0;
  const span = Math.max(1, maxTotal - minTotal);
  const chipsThisWeek = gw?.entries.filter((e) => e.chip) ?? [];
  const showDeadline = state.next && (!state.current || state.current.state !== "live");

  if (!state.current) {
    return (
      <div className="space-y-8">
        <section className="card p-5 sm:p-7">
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
            {state.managers.map((m) => (
              <li key={m.entry} className="card flex items-center gap-3 p-3">
                <Avatar name={m.name} photo={m.photo} color={m.color} size="md" />
                <span className="min-w-0">
                  <span className="block truncate font-semibold">{m.short}</span>
                  <bdi className="block truncate text-xs text-mute">{m.teamName}</bdi>
                </span>
              </li>
            ))}
          </ul>
        </section>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Leader */}
      <section aria-labelledby="leader" className="card relative overflow-hidden p-5 sm:p-7">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -left-24 -top-24 h-72 w-72 rounded-full opacity-25 blur-3xl"
          style={{ background: leader?.color ?? "var(--color-gold)" }}
        />
        <div className="relative flex flex-wrap items-center gap-2 text-sm">
          <span className="font-display font-semibold text-gold-soft">{state.leagueName}</span>
          {state.current ? (
            <>
              <span className="text-mute">·</span>
              <span className="text-soft">{gwLabel(state.current.id)}</span>
              <GwBadge state={state.current.state} />
            </>
          ) : null}
        </div>

        {leader ? (
          <div className="relative mt-5 flex items-center gap-4">
            <Avatar name={leader.name} photo={leader.photo} color={leader.color} size="xl" ring />
            <div className="min-w-0">
              <p className="flex items-center gap-1.5 text-sm font-medium text-gold">
                <Crown className="h-4 w-4" aria-hidden="true" />
                {state.seasonEnded ? "بطل الموسم" : "في الصدارة"}
              </p>
              <h1 id="leader" className="font-display text-3xl font-bold leading-tight sm:text-4xl">
                {leader.short}
              </h1>
              <p className="truncate text-sm text-soft">
                <bdi>{leader.teamName}</bdi>
              </p>
            </div>
            <div className="ms-auto hidden text-left sm:block">
              <div className="font-display text-5xl font-bold tnum">{num(leader.total)}</div>
              <div className="text-sm text-mute">نقطة</div>
            </div>
          </div>
        ) : null}

        <p className="relative mt-5 max-w-xl text-[15px] leading-7 text-ink/90">{headline(state)}</p>

        {leader ? (
          <dl className="relative mt-5 grid grid-cols-3 gap-2 text-center sm:hidden">
            <div className="rounded-2xl bg-night/50 py-2">
              <dt className="text-xs text-mute">المجموع</dt>
              <dd className="font-display text-xl font-semibold tnum">{num(leader.total)}</dd>
            </div>
            <div className="rounded-2xl bg-night/50 py-2">
              <dt className="text-xs text-mute">الجولة</dt>
              <dd className="font-display text-xl font-semibold tnum">{num(leader.gwPoints)}</dd>
            </div>
            <div className="rounded-2xl bg-night/50 py-2">
              <dt className="text-xs text-mute">الفارق</dt>
              <dd className="font-display text-xl font-semibold tnum">{second ? num(leader.total - second.total) : "–"}</dd>
            </div>
          </dl>
        ) : null}
      </section>

      {/* Table */}
      <section aria-labelledby="table-title">
        <SectionTitle title="الترتيب" href="/table" linkText="التفاصيل" />
        <h2 id="table-title" className="sr-only">
          الترتيب
        </h2>
        <ol className="card divide-y divide-line overflow-hidden">
          {state.managers.map((m) => (
            <li key={m.entry}>
              <Link
                href={`/managers/${m.slug}`}
                className="flex items-center gap-3 px-3 py-3 transition-colors hover:bg-white/[0.03] sm:px-4"
              >
                <span className="w-5 text-center font-display text-base font-semibold tnum text-soft">{num(m.rank)}</span>
                <Movement value={m.movement} />
                <Avatar name={m.name} photo={m.photo} color={m.color} size="md" />
                <span className="min-w-0 flex-1">
                  <span className="block truncate font-semibold">{m.short}</span>
                  <span className="mt-1 block h-1 overflow-hidden rounded-full bg-white/5">
                    <span
                      className="block h-full rounded-full"
                      style={{
                        width: `${12 + ((m.total - minTotal) / span) * 88}%`,
                        background: m.color,
                        opacity: 0.85,
                      }}
                    />
                  </span>
                </span>
                <span className="w-12 text-center">
                  <span className="block text-[11px] text-mute">الجولة</span>
                  <span className="block font-medium tnum">{num(m.gwPoints)}</span>
                </span>
                <span className="w-16 text-left">
                  <span className="block font-display text-lg font-semibold tnum">{num(m.total)}</span>
                  <span className="block text-[11px] text-mute tnum">
                    {m.gapToLeader ? `فارق ${num(m.gapToLeader)}` : "المتصدر"}
                  </span>
                </span>
              </Link>
            </li>
          ))}
        </ol>
      </section>

      {/* This gameweek */}
      {gw && gw.entries.length ? (
        <section aria-labelledby="gw-title">
          <SectionTitle
            title={`${gwLabel(gw.event.id)} باختصار`}
            href={`/gameweek/${gw.event.id}`}
            linkText="تفاصيل الجولة"
          />
          <h2 id="gw-title" className="sr-only">
            {gwLabel(gw.event.id)}
          </h2>
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            {highlights.map((h) => (
              <div key={h.key} className="card p-4">
                <p className="text-xs text-mute">{h.label}</p>
                <div className="mt-2 flex items-center gap-2">
                  <Avatar name={h.manager.name} photo={h.manager.photo} color={h.manager.color} size="sm" />
                  <span className="truncate font-semibold">{h.manager.short}</span>
                </div>
                <p className="mt-2 font-display text-3xl font-bold tnum">{h.value}</p>
                <p className="truncate text-xs text-soft">
                  <bdi>{h.note}</bdi>
                </p>
              </div>
            ))}
          </div>

          <div className="card mt-3 p-4">
            <h3 className="text-sm font-semibold text-soft">كباتن الجولة</h3>
            <ul className="mt-3 grid gap-2 sm:grid-cols-2">
              {gw.entries.map((e) => (
                <li key={e.manager.entry} className="flex items-center gap-2 text-sm">
                  <Avatar name={e.manager.name} photo={e.manager.photo} color={e.manager.color} size="sm" />
                  <span className="w-24 truncate">{e.manager.short}</span>
                  <span className="min-w-0 flex-1 truncate text-soft">
                    <bdi>{e.captain?.name ?? "–"}</bdi>
                    {e.captain?.multiplier === 3 ? <span className="ms-1 text-gold">×٣</span> : null}
                  </span>
                  <span className="font-semibold tnum">{e.captain ? num(e.captain.scored) : ""}</span>
                </li>
              ))}
            </ul>
            {chipsThisWeek.length ? (
              <p className="mt-4 border-t border-line pt-3 text-sm text-soft">
                {chipsThisWeek.map((e, i) => (
                  <span key={e.manager.entry}>
                    {i ? "، " : ""}
                    {e.manager.short} لعب <span className="text-gold-soft">{chipName(e.chip)}</span>
                  </span>
                ))}
              </p>
            ) : null}
          </div>
        </section>
      ) : null}

      {/* Next deadline */}
      {showDeadline && state.next ? (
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
            <Link href="/fixtures" className="inline-flex shrink-0 items-center text-sm font-medium text-gold">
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
        <ShareButton text={whatsappText(state, gw)} />
        <p className="text-xs text-mute">
          البيانات من موقع الفانتازي الرسمي وتتحدث كل دقيقة تقريباً.
          {state.current?.state === "live" ? ` النقاط الحية قد تتغير بعد احتساب البونص والتبديلات التلقائية.` : ""}
        </p>
      </section>
    </div>
  );
}

export function generateMetadata() {
  return { title: { absolute: "ديلموندو · دوري العائلة في الفانتازي" } };
}
