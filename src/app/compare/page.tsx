import Link from "next/link";

import { PlayerPhoto } from "@/components/Art";
import { Avatar } from "@/components/Avatar";
import { PageTitle, SectionTitle } from "@/components/ui";
import { chipName, gwLabel, num, points } from "@/lib/format";
import { headToHead } from "@/lib/insights";
import { findManager, getGameweek, getLeagueState, type Manager, type PickView } from "@/lib/league";

export const metadata = { title: "مواجهة" };

function Picker({ all, active, other, side }: { all: Manager[]; active: Manager; other: Manager; side: "a" | "b" }) {
  return (
    <div>
      <p className="mb-1.5 text-xs text-mute">{side === "a" ? "الأول" : "التاني"}</p>
      <ul className="flex flex-wrap gap-1.5">
        {all.map((m) => {
          const on = m.entry === active.entry;
          const taken = m.entry === other.entry;
          const href = side === "a" ? `/compare?a=${m.slug}&b=${other.slug}` : `/compare?a=${other.slug}&b=${m.slug}`;
          return (
            <li key={m.entry} className="shrink-0">
              {taken ? (
                <span className="flex items-center gap-1.5 rounded-full border border-line py-1 pe-3 ps-1 text-sm opacity-30">
                  <Avatar name={m.name} team={m.teamName} photo={m.photo} color={m.color} size="sm" />
                  {m.short}
                </span>
              ) : (
                <Link
                  href={href}
                  scroll={false}
                  aria-current={on ? "true" : undefined}
                  className="flex items-center gap-1.5 rounded-full border py-1 pe-3 ps-1 text-sm transition-colors"
                  style={on ? { borderColor: m.color, background: `${m.color}26` } : { borderColor: "rgb(255 255 255 / 0.1)" }}
                >
                  <Avatar name={m.name} team={m.teamName} photo={m.photo} color={m.color} size="sm" />
                  <span className={on ? "font-semibold" : "text-soft"}>{m.short}</span>
                </Link>
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
}

function Mini({ p }: { p: PickView }) {
  return (
    <li className="flex w-16 shrink-0 flex-col items-center">
      <span className="h-14 overflow-hidden">
        <PlayerPhoto code={p.code} className="h-16 w-auto object-contain" />
      </span>
      <span className="w-full truncate text-center text-[11px]">
        <bdi>{p.name}</bdi>
      </span>
    </li>
  );
}

export default async function ComparePage({ searchParams }: { searchParams: Promise<{ a?: string; b?: string }> }) {
  const sp = await searchParams;
  const state = await getLeagueState();
  const ms = state.managers;
  if (ms.length < 2) {
    return <PageTitle title="مواجهة" sub="تحتاج اثنين على الأقل في الدوري." />;
  }
  const a = (sp.a && findManager(state, sp.a)) || ms[0];
  let b = (sp.b && findManager(state, sp.b)) || ms[1];
  if (a.entry === b.entry) b = ms.find((m) => m.entry !== a.entry)!;

  const gw = state.current ? await getGameweek(state, state.current.id) : null;
  const h = headToHead(a, b, gw);
  const totalGames = h.aWins + h.bWins + h.draws;

  return (
    <div className="space-y-8">
      <PageTitle title="مواجهة" sub="اختر أي اثنين وشوف مين أحسن من مين، جولة بجولة" />

      <section className="card relative overflow-hidden p-5">
        <div
          aria-hidden="true"
          className="absolute inset-0"
          style={{ background: `linear-gradient(90deg, ${b.color}30, transparent 45%, transparent 55%, ${a.color}30)` }}
        />
        <div className="relative grid grid-cols-[1fr_auto_1fr] items-start gap-2 text-center">
          <div className="rise">
            <div className="flex justify-center">
              <Avatar name={a.name} team={a.teamName} photo={a.photo} color={a.color} size="lg" ring />
            </div>
            <p className="mt-2 font-display text-lg font-bold">{a.short}</p>
            <bdi className="block truncate text-xs text-mute">{a.teamName}</bdi>
            <p className="mt-2 font-display text-3xl font-extrabold tnum">{num(a.total)}</p>
          </div>
          <span className="mt-6 font-display text-xl font-extrabold text-mute">ضد</span>
          <div className="rise" style={{ "--i": 1 } as React.CSSProperties}>
            <div className="flex justify-center">
              <Avatar name={b.name} team={b.teamName} photo={b.photo} color={b.color} size="lg" ring />
            </div>
            <p className="mt-2 font-display text-lg font-bold">{b.short}</p>
            <bdi className="block truncate text-xs text-mute">{b.teamName}</bdi>
            <p className="mt-2 font-display text-3xl font-extrabold tnum">{num(b.total)}</p>
          </div>
        </div>
        <div className="relative mt-5 space-y-3 border-t border-line pt-4">
          <Picker all={ms} active={a} other={b} side="a" />
          <Picker all={ms} active={b} other={a} side="b" />
        </div>
        <p className="relative mt-4 text-center text-sm text-soft">
          {a.total === b.total
            ? "نفس المجموع بالضبط. واحد فيهم بيغش."
            : a.total > b.total
              ? `${a.short} متقدم بـ${points(a.total - b.total)}.`
              : `${b.short} متقدم بـ${points(b.total - a.total)}.`}
        </p>
      </section>

      <section>
        <SectionTitle title="جولة بجولة" sub={`من فاز بأكثر جولات في ${num(totalGames)} جولة`} />
        <div className="card p-4">
          <div className="flex h-4 overflow-hidden rounded-full" role="img" aria-label={`${a.short} ${num(h.aWins)}، تعادل ${num(h.draws)}، ${b.short} ${num(h.bWins)}`}>
            <span className="grow-x" style={{ width: `${(h.aWins / Math.max(1, totalGames)) * 100}%`, background: a.color }} />
            <span style={{ width: `${(h.draws / Math.max(1, totalGames)) * 100}%`, background: "rgb(255 255 255 / 0.2)" }} />
            <span style={{ width: `${(h.bWins / Math.max(1, totalGames)) * 100}%`, background: b.color }} />
          </div>
          <div className="mt-3 grid grid-cols-3 text-center">
            <div>
              <p className="font-display text-3xl font-bold tnum">{num(h.aWins)}</p>
              <p className="text-xs text-mute">فاز {a.short}</p>
            </div>
            <div>
              <p className="font-display text-3xl font-bold tnum text-mute">{num(h.draws)}</p>
              <p className="text-xs text-mute">تعادل</p>
            </div>
            <div>
              <p className="font-display text-3xl font-bold tnum">{num(h.bWins)}</p>
              <p className="text-xs text-mute">فاز {b.short}</p>
            </div>
          </div>
          <div className="mt-4 grid gap-2 border-t border-line pt-3 text-sm text-soft sm:grid-cols-2">
            {h.biggestA ? (
              <p>
                أكبر فوز لـ{a.short}: بفارق {points(h.biggestA.margin)} في {gwLabel(h.biggestA.event)}
              </p>
            ) : null}
            {h.biggestB ? (
              <p>
                أكبر فوز لـ{b.short}: بفارق {points(h.biggestB.margin)} في {gwLabel(h.biggestB.event)}
              </p>
            ) : null}
          </div>

          <div className="mt-5 space-y-1.5" aria-label="النقاط في كل جولة">
            {a.history.map((ha, i) => {
              const hb = b.history.find((x) => x.event === ha.event);
              return (
                <div key={ha.event} className="grid grid-cols-[1fr_2.2rem_1fr] items-center gap-2 text-xs">
                  <div className="flex items-center justify-end gap-1.5">
                    <span className="tnum text-soft">{num(ha.net)}</span>
                    <span
                      className="grow-x block h-2.5 rounded-full"
                      style={{ "--i": i, width: `${(ha.net / 130) * 100}%`, background: a.color, opacity: hb && ha.net >= hb.net ? 1 : 0.35, transformOrigin: "left center" } as React.CSSProperties}
                    />
                  </div>
                  <span className="text-center text-mute tnum">{num(ha.event)}</span>
                  <div className="flex items-center gap-1.5">
                    <span
                      className="grow-x block h-2.5 rounded-full"
                      style={{ "--i": i, width: `${((hb?.net ?? 0) / 130) * 100}%`, background: b.color, opacity: hb && hb.net >= ha.net ? 1 : 0.35 } as React.CSSProperties}
                    />
                    <span className="tnum text-soft">{num(hb?.net)}</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {gw && (h.shared.length || h.onlyA.length) ? (
        <section>
          <SectionTitle title={`تشكيلتهم في ${gwLabel(gw.event.id)}`} sub={`${num(h.shared.length)} لاعبين مشتركين من ١١`} />
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div className="card min-w-0 p-3">
              <p className="mb-2 text-xs font-semibold" style={{ color: a.color }}>
                عند {a.short} فقط
              </p>
              <ul className="flex flex-wrap gap-1">{h.onlyA.map((p) => <Mini key={p.id} p={p} />)}</ul>
            </div>
            <div className="card min-w-0 p-3">
              <p className="mb-2 text-xs font-semibold text-soft">عند الاثنين</p>
              <ul className="flex flex-wrap gap-1">{h.shared.map((p) => <Mini key={p.id} p={p} />)}</ul>
            </div>
            <div className="card min-w-0 p-3">
              <p className="mb-2 text-xs font-semibold" style={{ color: b.color }}>
                عند {b.short} فقط
              </p>
              <ul className="flex flex-wrap gap-1">{h.onlyB.map((p) => <Mini key={p.id} p={p} />)}</ul>
            </div>
          </div>
        </section>
      ) : null}

      <section>
        <SectionTitle title="الميزات" sub="الأدوات الخاصة اللي استخدمها كل واحد" />
        <div className="grid grid-cols-2 gap-3">
          {[a, b].map((m) => (
            <div key={m.entry} className="card min-w-0 p-4">
              <p className="mb-2 font-semibold">{m.short}</p>
              {m.chips.length ? (
                <ul className="space-y-1 text-sm text-soft">
                  {m.chips.map((c) => (
                    <li key={`${c.name}${c.event}`}>
                      {chipName(c.name)} <span className="text-mute">· {gwLabel(c.event)}</span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-sm text-mute">لم يستخدم شيئاً.</p>
              )}
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
