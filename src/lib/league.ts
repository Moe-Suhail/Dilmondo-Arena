import { cache } from "react";
import { connection } from "next/server";

import { memberForFplName, type MemberProfile } from "@/data/members";
import { CURRENT_SEASON, LEAGUE_ID } from "@/data/seasons";
import {
  getBootstrap,
  getFixtures,
  getHistory,
  getLeague,
  getLive,
  getPicks,
  type Bootstrap,
  type RawEvent,
  type RawFixture,
  type RawHistory,
  type RawPicks,
} from "@/lib/fpl";

export type GwState = "live" | "provisional" | "final" | "upcoming";

export interface GwRow {
  event: number;
  points: number; // as FPL scores it, before transfer hits
  net: number; // after hits
  cost: number;
  total: number;
  bench: number;
  transfers: number;
  overallRank: number | null;
  leagueRank: number;
}

export interface Manager {
  entry: number;
  slug: string;
  teamName: string;
  fplName: string;
  member: MemberProfile | null;
  name: string;
  short: string;
  nickname: string;
  color: string;
  photo: string | null;
  rank: number;
  lastRank: number | null;
  movement: number; // positive = climbed
  total: number;
  gwPoints: number; // latest gameweek, net of hits
  gapToLeader: number;
  gapToNext: number | null; // to the manager directly above
  history: GwRow[];
  chips: Array<{ name: string; event: number }>;
  past: Array<{ season: string; total: number }>;
  overallRank: number | null;
  gwWins: number;
}

export interface EventInfo {
  id: number;
  deadline: string;
  average: number;
  highest: number | null;
  state: GwState;
}

export interface LeagueState {
  leagueId: number;
  leagueName: string;
  season: string;
  managers: Manager[];
  current: EventInfo | null; // the gameweek on screen right now
  next: EventInfo | null;
  totalEvents: number;
  finishedEvents: number;
  seasonEnded: boolean;
  bootstrap: Bootstrap;
  fixtures: RawFixture[];
  fetchedAt: string;
}

function eventState(event: RawEvent, fixtures: RawFixture[]): GwState {
  if (event.finished && event.data_checked) return "final";
  if (event.finished) return "provisional";
  const own = fixtures.filter((f) => f.event === event.id);
  if (!own.length) return event.is_current ? "live" : "upcoming";
  if (own.every((f) => f.finished || f.finished_provisional)) return "provisional";
  if (own.some((f) => f.started)) return "live";
  return new Date(event.deadline_time).getTime() < Date.now() ? "live" : "upcoming";
}

function toEventInfo(event: RawEvent | undefined, fixtures: RawFixture[]): EventInfo | null {
  if (!event) return null;
  return {
    id: event.id,
    deadline: event.deadline_time,
    average: event.average_entry_score,
    highest: event.highest_score,
    state: eventState(event, fixtures),
  };
}

function cleanLeagueName(name: string) {
  return name.replace(/[\u{1F300}-\u{1FAFF}☀-➿️]/gu, "").trim();
}

export const getLeagueState = cache(async (): Promise<LeagueState> => {
  // Always render at request time; the FPL responses themselves are cached for about a minute.
  await connection();
  const [league, bootstrap, fixtures] = await Promise.all([
    getLeague(LEAGUE_ID),
    getBootstrap(),
    getFixtures().catch(() => [] as RawFixture[]),
  ]);

  const rows = league.standings.results;
  const histories = await Promise.all(
    rows.map((row) => getHistory(row.entry).catch(() => ({ current: [], chips: [], past: [] }) as RawHistory)),
  );

  const currentRaw =
    bootstrap.events.find((e) => e.is_current) ??
    [...bootstrap.events].reverse().find((e) => e.finished) ??
    undefined;
  const nextRaw = bootstrap.events.find((e) => e.is_next);
  const current = toEventInfo(currentRaw, fixtures);
  const next = toEventInfo(nextRaw, fixtures);
  const finishedEvents = bootstrap.events.filter((e) => e.finished).length;

  // League position after every gameweek, from cumulative totals.
  const lastEvent = currentRaw?.id ?? 0;
  const rankByEvent = new Map<string, number>();
  for (let ev = 1; ev <= lastEvent; ev++) {
    const totals = rows.map((row, i) => ({
      entry: row.entry,
      total: histories[i].current.find((h) => h.event === ev)?.total_points ?? -1,
    }));
    const sorted = [...totals].sort((a, b) => b.total - a.total);
    for (const t of totals) {
      rankByEvent.set(`${t.entry}:${ev}`, sorted.findIndex((s) => s.total === t.total) + 1);
    }
  }

  // Who won each gameweek (ties share it).
  const winsByEntry = new Map<number, number>();
  for (let ev = 1; ev <= lastEvent; ev++) {
    const evRaw = bootstrap.events.find((e) => e.id === ev);
    if (!evRaw?.finished) continue;
    const scores = rows.map((row, i) => {
      const h = histories[i].current.find((x) => x.event === ev);
      return { entry: row.entry, net: h ? h.points - h.event_transfers_cost : -Infinity };
    });
    const best = Math.max(...scores.map((s) => s.net));
    for (const s of scores) if (s.net === best) winsByEntry.set(s.entry, (winsByEntry.get(s.entry) ?? 0) + 1);
  }

  const sortedRows = [...rows].sort((a, b) => a.rank - b.rank || b.total - a.total);
  const leaderTotal = sortedRows[0]?.total ?? 0;

  const managers: Manager[] = sortedRows.map((row, index) => {
    const hist = histories[rows.indexOf(row)];
    const member = memberForFplName(row.player_name);
    const history: GwRow[] = hist.current.map((h) => ({
      event: h.event,
      points: h.points,
      net: h.points - h.event_transfers_cost,
      cost: h.event_transfers_cost,
      total: h.total_points,
      bench: h.points_on_bench,
      transfers: h.event_transfers,
      overallRank: h.overall_rank,
      leagueRank: rankByEvent.get(`${row.entry}:${h.event}`) ?? row.rank,
    }));
    const latest = history.find((h) => h.event === current?.id) ?? history.at(-1);
    const above = sortedRows[index - 1];
    return {
      entry: row.entry,
      slug: member?.slug ?? String(row.entry),
      teamName: row.entry_name.replace(/[،,]\s*$/, "").trim(),
      fplName: row.player_name,
      member,
      name: member?.name ?? row.player_name,
      short: member?.short ?? row.player_name,
      nickname: member?.nickname ?? row.entry_name,
      color: member?.color ?? "#9aa5b8",
      photo: member?.photo ?? null,
      rank: row.rank || index + 1,
      lastRank: row.last_rank || null,
      movement: row.last_rank ? row.last_rank - row.rank : 0,
      total: row.total,
      gwPoints: latest?.net ?? row.event_total,
      gapToLeader: leaderTotal - row.total,
      gapToNext: above ? above.total - row.total : null,
      history,
      chips: hist.chips.map((c) => ({ name: c.name, event: c.event })),
      past: hist.past.map((p) => ({ season: p.season_name, total: p.total_points })),
      overallRank: latest?.overallRank ?? null,
      gwWins: winsByEntry.get(row.entry) ?? 0,
    };
  });

  return {
    leagueId: LEAGUE_ID,
    leagueName: cleanLeagueName(league.league.name) || "Dilmondo",
    season: CURRENT_SEASON,
    managers,
    current,
    next,
    totalEvents: bootstrap.events.length,
    finishedEvents,
    seasonEnded: bootstrap.events.length > 0 && finishedEvents === bootstrap.events.length,
    bootstrap,
    fixtures,
    fetchedAt: new Date().toISOString(),
  };
});

/* ---------- one gameweek in detail ---------- */

export interface PickView {
  id: number;
  name: string;
  team: string;
  teamCode: number;
  position: number; // 1 GK, 2 DEF, 3 MID, 4 FWD
  points: number; // raw, before captaincy
  scored: number; // after multiplier
  minutes: number;
  multiplier: number;
  captain: boolean;
  vice: boolean;
  bench: boolean;
  played: boolean; // his match has kicked off or ended
  done: boolean; // every match of his team this week is over
  code: number;
}

export interface GwEntryView {
  manager: Manager;
  points: number;
  net: number;
  cost: number;
  chip: string | null;
  captain: PickView | null;
  benchPoints: number;
  yetToPlay: number;
  picks: PickView[];
  rankInGw: number;
}

export interface GwView {
  event: EventInfo;
  entries: GwEntryView[];
  topPlayer: { name: string; points: number; code: number; teamCode: number; team: string } | null;
}

export async function getGameweek(state: LeagueState, eventId: number): Promise<GwView | null> {
  const raw = state.bootstrap.events.find((e) => e.id === eventId);
  if (!raw) return null;
  const event = toEventInfo(raw, state.fixtures)!;
  if (event.state === "upcoming") return { event, entries: [], topPlayer: null };
  const settled = event.state === "final";

  const [live, ...picks] = await Promise.all([
    getLive(eventId, settled),
    ...state.managers.map((m) => getPicks(m.entry, eventId, settled)),
  ]);

  const elements = new Map(state.bootstrap.elements.map((e) => [e.id, e]));
  const teams = new Map(state.bootstrap.teams.map((t) => [t.id, t]));
  const weekFixtures = state.fixtures.filter((f) => f.event === eventId);

  function view(pick: RawPicks["picks"][number]): PickView {
    const el = elements.get(pick.element);
    const lp = live[pick.element];
    const teamFixtures = weekFixtures.filter((f) => f.team_h === el?.team || f.team_a === el?.team);
    const points = lp?.p ?? 0;
    return {
      id: pick.element,
      name: el?.web_name ?? `#${pick.element}`,
      team: teams.get(el?.team ?? 0)?.short_name ?? "",
      teamCode: teams.get(el?.team ?? 0)?.code ?? 0,
      position: el?.element_type ?? 3,
      points,
      scored: points * pick.multiplier,
      minutes: lp?.m ?? 0,
      multiplier: pick.multiplier,
      captain: pick.is_captain,
      vice: pick.is_vice_captain,
      bench: pick.position > 11,
      played: teamFixtures.some((f) => f.started || f.finished),
      done: teamFixtures.length > 0 && teamFixtures.every((f) => f.finished || f.finished_provisional),
      code: el?.code ?? 0,
    };
  }

  const entries: GwEntryView[] = state.managers.map((manager, i) => {
    const h = manager.history.find((x) => x.event === eventId);
    const p = picks[i];
    const pv = p ? p.picks.map(view) : [];
    const starters = pv.filter((x) => !x.bench);
    const captain = pv.find((x) => x.captain) ?? null;
    return {
      manager,
      points: h?.points ?? 0,
      net: h?.net ?? 0,
      cost: h?.cost ?? 0,
      chip: p?.active_chip ?? null,
      captain,
      benchPoints: h?.bench ?? pv.filter((x) => x.bench).reduce((s, x) => s + x.points, 0),
      yetToPlay: starters.filter((x) => !x.done).length,
      picks: pv,
      rankInGw: 0,
    };
  });

  const byNet = [...entries].sort((a, b) => b.net - a.net);
  for (const e of entries) e.rankInGw = byNet.findIndex((x) => x.net === e.net) + 1;
  entries.sort((a, b) => a.rankInGw - b.rankInGw || b.manager.total - a.manager.total);

  const topId = raw.top_element;
  const top = topId ? elements.get(topId) : null;
  return {
    event,
    entries,
    topPlayer:
      top && live[top.id]
        ? {
            name: top.web_name,
            points: live[top.id].p,
            code: top.code,
            teamCode: teams.get(top.team)?.code ?? 0,
            team: teams.get(top.team)?.short_name ?? "",
          }
        : null,
  };
}

export function findManager(state: LeagueState, slug: string) {
  return state.managers.find((m) => m.slug === slug || String(m.entry) === slug) ?? null;
}
