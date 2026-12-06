import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronLeft, ChevronRight } from "lucide-react";

import { LocalTime } from "@/components/LocalTime";
import { gwLabel, num, teamAr } from "@/lib/format";
import { getLeagueState } from "@/lib/league";


export async function generateMetadata({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return { title: `مباريات ${gwLabel(Number(id))}` };
}

const dayKey = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Riyadh", year: "numeric", month: "2-digit", day: "2-digit" });

export default async function FixturesPage({ params }: { params: Promise<{ id: string }> }) {
  const { id: raw } = await params;
  const id = Number(raw);
  const state = await getLeagueState();
  if (!Number.isInteger(id) || id < 1 || id > state.totalEvents) notFound();

  const teams = new Map(state.bootstrap.teams.map((t) => [t.id, t]));
  const fixtures = state.fixtures
    .filter((f) => f.event === id)
    .sort((a, b) => (a.kickoff_time ?? "").localeCompare(b.kickoff_time ?? ""));

  const groups: Array<{ key: string; iso: string; items: typeof fixtures }> = [];
  for (const f of fixtures) {
    const key = f.kickoff_time ? dayKey.format(new Date(f.kickoff_time)) : "tbd";
    const g = groups.find((x) => x.key === key);
    if (g) g.items.push(f);
    else groups.push({ key, iso: f.kickoff_time ?? "", items: [f] });
  }

  return (
    <div>
      <div className="mb-5 mt-2 flex items-center justify-between gap-2">
        <Link
          href={`/fixtures/${id - 1}`}
          aria-label="الجولة السابقة"
          className={`flex h-10 w-10 items-center justify-center rounded-full bg-white/5 ${id <= 1 ? "pointer-events-none opacity-30" : ""}`}
        >
          <ChevronRight className="h-5 w-5" aria-hidden="true" />
        </Link>
        <div className="text-center">
          <h1 className="font-display text-2xl font-bold">مباريات {gwLabel(id)}</h1>
          <p className="text-xs text-mute">المواعيد بتوقيت جهازك</p>
        </div>
        <Link
          href={`/fixtures/${id + 1}`}
          aria-label="الجولة التالية"
          className={`flex h-10 w-10 items-center justify-center rounded-full bg-white/5 ${id >= state.totalEvents ? "pointer-events-none opacity-30" : ""}`}
        >
          <ChevronLeft className="h-5 w-5" aria-hidden="true" />
        </Link>
      </div>

      {!fixtures.length ? (
        <div className="card p-6 text-center text-sm text-mute">لا توجد مباريات معروفة لهذه الجولة حتى الآن.</div>
      ) : (
        <div className="space-y-6">
          {groups.map((g) => (
            <section key={g.key}>
              <h2 className="mb-2 text-sm font-semibold text-soft">
                {g.iso ? <LocalTime iso={g.iso} options={{ weekday: "long", day: "numeric", month: "long" }} /> : "موعد لم يُحدد"}
              </h2>
              <ul className="card divide-y divide-line overflow-hidden">
                {g.items.map((f) => {
                  const home = teams.get(f.team_h);
                  const away = teams.get(f.team_a);
                  const started = Boolean(f.started);
                  const over = f.finished || f.finished_provisional;
                  return (
                    <li key={f.id} className="grid grid-cols-[1fr_auto_1fr] items-center gap-2 px-3 py-3.5 sm:px-5">
                      <span className="flex min-w-0 items-center gap-2">
                        <span className="truncate font-semibold">{teamAr(home?.short_name ?? "", home?.name)}</span>
                      </span>
                      <span className="flex w-24 flex-col items-center">
                        {started ? (
                          <span className="font-display text-xl font-bold tnum">
                            {num(f.team_h_score ?? 0)} – {num(f.team_a_score ?? 0)}
                          </span>
                        ) : f.kickoff_time ? (
                          <LocalTime
                            iso={f.kickoff_time}
                            options={{ hour: "numeric", minute: "2-digit" }}
                            className="rounded-full bg-white/5 px-3 py-1 text-sm font-medium tnum"
                          />
                        ) : (
                          <span className="text-sm text-mute">لاحقاً</span>
                        )}
                        {started && !over ? (
                          <span className="mt-0.5 flex items-center gap-1 text-[11px] text-[#ff8f99]">
                            <span className="live-dot" aria-hidden="true" />
                            {f.minutes ? `الدقيقة ${num(f.minutes)}` : "جارية"}
                          </span>
                        ) : over ? (
                          <span className="mt-0.5 text-[11px] text-mute">انتهت</span>
                        ) : null}
                      </span>
                      <span className="flex min-w-0 items-center justify-end gap-2">
                        <span className="truncate text-left font-semibold">{teamAr(away?.short_name ?? "", away?.name)}</span>
                      </span>
                    </li>
                  );
                })}
              </ul>
            </section>
          ))}
        </div>
      )}
    </div>
  );
}
