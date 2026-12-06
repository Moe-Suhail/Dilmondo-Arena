import Link from "next/link";
import { Crown, Medal } from "lucide-react";

import { Avatar } from "@/components/Avatar";
import { PageTitle, SectionTitle } from "@/components/ui";
import { memberForFplName } from "@/data/members";
import { PAST_SEASONS } from "@/data/seasons";
import { gwLabel, num, points } from "@/lib/format";
import { getLeagueState } from "@/lib/league";

export const metadata = { title: "سجل الأبطال" };

const MEDAL = ["#e2b33c", "#c9d1dc", "#d08a52"];

export default async function HonoursPage() {
  const state = await getLeagueState().catch(() => null);
  const leader = state?.managers[0];

  return (
    <div className="space-y-8">
      <PageTitle title="سجل الأبطال" sub="كل موسم من مواسم ديلموندو، ومن رفع الكأس فيه" />

      {state && leader && !state.seasonEnded ? (
        <section className="card flex items-center gap-4 p-5">
          <Avatar name={leader.name} team={leader.teamName} photo={leader.photo} color={leader.color} size="lg" />
          <div className="min-w-0 flex-1">
            <p className="text-xs text-mute">
              {state.season} · {state.leagueName} · الموسم جارٍ
            </p>
            <p className="mt-0.5 font-semibold">
              {leader.short} يتصدر {state.current ? `بعد ${gwLabel(state.current.id)}` : ""}
            </p>
            <p className="text-sm text-soft">
              {state.managers[1] ? `بفارق ${points(leader.total - state.managers[1].total)} عن ${state.managers[1].short}` : ""}
            </p>
          </div>
          <Link href="/table" className="text-sm font-medium text-gold">
            الترتيب
          </Link>
        </section>
      ) : null}

      {PAST_SEASONS.map((s) => {
        const rows = s.rows.map((r, i) => ({ ...r, rank: i + 1, member: memberForFplName(r.fplName) }));
        const champ = rows[0];
        const margin = rows[1] ? champ.total - rows[1].total : 0;
        return (
          <section key={s.season} aria-labelledby={`s-${s.season}`}>
            <SectionTitle title={`${s.league} · ${s.season}`} />
            <h2 id={`s-${s.season}`} className="sr-only">
              {s.league} {s.season}
            </h2>
            <div className="card relative overflow-hidden p-5 text-center sm:p-8">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 -top-28 mx-auto h-64 w-64 rounded-full bg-gold/25 blur-3xl"
              />
              <Crown className="relative mx-auto h-7 w-7 text-gold" aria-hidden="true" />
              <div className="relative mt-3 flex justify-center">
                <Avatar
                  name={champ.member?.name ?? champ.fplName}
                  team={champ.team}
                  photo={champ.member?.photo}
                  color={champ.member?.color ?? "#e2b33c"}
                  size="xl"
                  ring
                />
              </div>
              <p className="relative mt-4 text-xs font-medium text-gold">بطل الموسم</p>
              <p className="relative font-display text-3xl font-bold">{champ.member?.name ?? champ.fplName}</p>
              {champ.member?.nickname ? <p className="relative text-sm text-gold-soft">{champ.member.nickname}</p> : null}
              <p className="relative mt-2 text-sm text-soft">
                {num(champ.total)} نقطة، وفاز بفارق {points(margin)} عن {rows[1]?.member?.short ?? rows[1]?.fplName}
              </p>

              <ol className="relative mx-auto mt-6 max-w-md divide-y divide-line text-start text-sm">
                {rows.map((r) => (
                  <li key={r.fplName} className="flex items-center gap-3 py-2.5">
                    <span className="w-6 text-center">
                      {r.rank <= 3 ? (
                        <Medal className="mx-auto h-4 w-4" style={{ color: MEDAL[r.rank - 1] }} aria-label={`المركز ${num(r.rank)}`} />
                      ) : (
                        <span className="tnum text-mute">{num(r.rank)}</span>
                      )}
                    </span>
                    <Avatar name={r.member?.name ?? r.fplName} team={r.team} photo={r.member?.photo} color={r.member?.color ?? "#9aa5b8"} size="sm" />
                    <span className="min-w-0 flex-1">
                      <span className="block font-medium leading-tight">{r.member?.short ?? r.fplName}</span>
                      <bdi className="block truncate text-xs text-mute">{r.team}</bdi>
                    </span>
                    <span className="font-display font-semibold tnum">{num(r.total)}</span>
                  </li>
                ))}
              </ol>
            </div>
          </section>
        );
      })}
    </div>
  );
}
