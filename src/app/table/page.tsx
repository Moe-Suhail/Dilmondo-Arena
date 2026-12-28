import Link from "next/link";

import { Avatar } from "@/components/Avatar";
import { Movement } from "@/components/Movement";
import { RankChart } from "@/components/RankChart";
import { PageTitle, SectionTitle } from "@/components/ui";
import { chipName, gwLabel, num } from "@/lib/format";
import { getLeagueState } from "@/lib/league";
import { isTied, roastTag } from "@/lib/stories";

export const metadata = { title: "الترتيب" };

const ALL_CHIPS = ["wildcard", "freehit", "bboost", "3xc"];

export default async function TablePage() {
  const state = await getLeagueState();
  const ms = state.managers;
  const last5 = (m: (typeof ms)[number]) => m.history.slice(-5);
  const totalHits = (m: (typeof ms)[number]) => m.history.reduce((s, h) => s + h.cost, 0);
  const totalBench = (m: (typeof ms)[number]) => m.history.reduce((s, h) => s + h.bench, 0);
  const season = state.current ? `بعد ${gwLabel(state.current.id)} من ${num(state.totalEvents)}` : "";

  if (!state.current) {
    return (
      <div>
        <PageTitle title={`ترتيب ${state.leagueName}`} />
        <div className="card p-6 text-center text-sm text-soft">الترتيب يظهر هنا بعد انتهاء أول جولة من الموسم.</div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <PageTitle title={`ترتيب ${state.leagueName}`} sub={season} />

      <section aria-label="جدول الترتيب" className="card overflow-hidden">
        <div className="scroll-x">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-line text-xs text-mute">
                <th scope="col" className="w-10 py-3 pe-1 ps-3 text-center font-medium">#</th>
                <th scope="col" className="py-3 text-start font-medium">المدير</th>
                <th scope="col" className="hidden px-2 py-3 font-medium sm:table-cell">آخر ٥ جولات</th>
                <th scope="col" className="px-2 py-3 font-medium">الجولة</th>
                <th scope="col" className="hidden px-2 py-3 font-medium sm:table-cell">الفارق</th>
                <th scope="col" className="py-3 pe-3 ps-2 font-medium">المجموع</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {ms.map((m, i) => (
                <tr key={m.entry} className="rise transition-colors hover:bg-white/[0.03]" style={{ "--i": i } as React.CSSProperties}>
                  <td className="py-3 pe-1 ps-3">
                    <div className="flex items-center gap-1">
                      <span className="w-4 text-center font-display font-semibold tnum">{num(m.rank)}</span>
                      <Movement value={m.movement} />
                    </div>
                  </td>
                  <td className="py-3">
                    <Link href={`/managers/${m.slug}`} className="flex items-center gap-2.5">
                      <Avatar name={m.name} team={m.teamName} photo={m.photo} color={m.color} size="sm" />
                      <span className="min-w-0">
                        <span className="block font-semibold leading-tight">{m.short}</span>
                        <bdi className="block truncate text-xs text-mute">{m.teamName}</bdi>
                        <span className={`chip mt-1 text-[11px] ${isTied(m, state) ? "tie-chip" : "bg-white/[0.06] text-gold-soft"}`}>{roastTag(m, state)}</span>
                      </span>
                    </Link>
                  </td>
                  <td className="hidden px-2 py-3 sm:table-cell">
                    <div className="flex items-end justify-center gap-1" aria-label={`آخر ٥ جولات: ${last5(m).map((h) => num(h.net)).join("، ")}`}>
                      {last5(m).map((h) => (
                        <span
                          key={h.event}
                          title={`${gwLabel(h.event)}: ${num(h.net)}`}
                          className="w-2 rounded-sm"
                          style={{ height: `${Math.max(4, Math.min(28, h.net / 3.5))}px`, background: m.color, opacity: 0.85 }}
                        />
                      ))}
                    </div>
                  </td>
                  <td className="px-2 py-3 text-center tnum">{num(m.gwPoints)}</td>
                  <td className="hidden px-2 py-3 text-center text-mute tnum sm:table-cell">{m.gapToLeader ? num(m.gapToLeader) : "–"}</td>
                  <td className="py-3 pe-3 ps-2 text-center">
                    <span className="block font-display text-base font-bold tnum">{num(m.total)}</span>
                    <span className="block text-[11px] text-mute tnum sm:hidden">{m.gapToLeader ? `فارق ${num(m.gapToLeader)}` : "المتصدر"}</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section>
        <SectionTitle title="مسار الترتيب" sub="اختار أي واحد وشوف طلعاته ونزلاته جولة بجولة" />
        <div className="card p-3 sm:p-5">
          <RankChart managers={ms} />
        </div>
      </section>

      <section>
        <SectionTitle title="أرقام الموسم" />
        <ul className="grid gap-3 sm:grid-cols-2">
          {ms.map((m) => {
            const best = [...m.history].sort((a, b) => b.net - a.net)[0];
            const half = (state.current?.id ?? 1) <= 19 ? 1 : 2;
            const usedThisHalf = m.chips.filter((c) => (half === 1 ? c.event <= 19 : c.event >= 20)).map((c) => c.name);
            const left = ALL_CHIPS.filter((c) => !usedThisHalf.includes(c));
            return (
              <li key={m.entry} className="card p-4">
                <div className="flex items-center gap-2.5">
                  <Avatar name={m.name} team={m.teamName} photo={m.photo} color={m.color} size="sm" />
                  <Link href={`/managers/${m.slug}`} className="font-semibold">
                    {m.short}
                  </Link>
                </div>
                <dl className="mt-3 grid grid-cols-4 gap-1 text-center">
                  <div>
                    <dt className="text-[11px] text-mute">فاز بجولات</dt>
                    <dd className="font-display text-lg font-semibold tnum">{num(m.gwWins)}</dd>
                  </div>
                  <div>
                    <dt className="text-[11px] text-mute">أعلى جولة</dt>
                    <dd className="font-display text-lg font-semibold tnum">{best ? num(best.net) : "–"}</dd>
                  </div>
                  <div>
                    <dt className="text-[11px] text-mute">خصم</dt>
                    <dd className="font-display text-lg font-semibold tnum">{num(totalHits(m))}</dd>
                  </div>
                  <div>
                    <dt className="text-[11px] text-mute">على الدكة</dt>
                    <dd className="font-display text-lg font-semibold tnum">{num(totalBench(m))}</dd>
                  </div>
                </dl>
                <p className="mt-3 border-t border-line pt-2.5 text-xs text-mute">
                  الميزات الباقية: <span className="text-soft">{left.length ? left.map((c) => chipName(c)).join("، ") : "لا شيء"}</span>
                </p>
              </li>
            );
          })}
        </ul>
        <p className="mt-2 text-xs text-mute">الميزات المتبقية محسوبة لنص الموسم الحالي، لأن الفانتازي بيجددها بعد الجولة ١٩.</p>
      </section>
    </div>
  );
}
