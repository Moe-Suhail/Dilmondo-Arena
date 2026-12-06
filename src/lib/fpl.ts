import { readFile } from "node:fs/promises";
import path from "node:path";
import { unstable_cache } from "next/cache";

/*
 * Thin client for the public Fantasy Premier League API.
 * Everything runs on the server; the browser never talks to FPL directly.
 * With FPL_DEV_DATA set, responses come from ./dev-data (handy where FPL is unreachable).
 */

const BASE = "https://fantasy.premierleague.com/api";
const DEV_DIR = process.env.FPL_DEV_DATA
  ? path.join(process.cwd(), process.env.FPL_DEV_DATA === "1" ? "dev-data" : process.env.FPL_DEV_DATA)
  : null;

export class FplUnavailableError extends Error {}

async function devRead<T>(file: string): Promise<T> {
  const raw = await readFile(path.join(DEV_DIR!, `${file}.json`), "utf8");
  return JSON.parse(raw) as T;
}

async function get<T>(apiPath: string, revalidate: number | false): Promise<T> {
  let lastStatus = 0;
  for (let attempt = 0; attempt < 3; attempt++) {
    const response = await fetch(`${BASE}${apiPath}`, {
      headers: {
        accept: "application/json",
        "user-agent": "Mozilla/5.0 (compatible; DilmondoArena/2.0)",
      },
      next: { revalidate },
    });
    if (response.ok) return (await response.json()) as T;
    lastStatus = response.status;
    if (response.status === 404) break;
    await new Promise((resolve) => setTimeout(resolve, 400 * (attempt + 1)));
  }
  throw new FplUnavailableError(`FPL ${apiPath} answered ${lastStatus}`);
}

/* ---------- raw shapes (only the fields we use) ---------- */

export interface RawEvent {
  id: number;
  name: string;
  deadline_time: string;
  average_entry_score: number;
  highest_score: number | null;
  finished: boolean;
  data_checked: boolean;
  is_current: boolean;
  is_next: boolean;
  top_element: number | null;
}

export interface RawTeam {
  id: number;
  name: string;
  short_name: string;
  code: number;
}

export interface RawElement {
  id: number;
  web_name: string;
  team: number;
  element_type: number;
  code: number;
  event_points: number;
  status: string;
}

export interface Bootstrap {
  events: RawEvent[];
  teams: RawTeam[];
  elements: RawElement[];
  totalPlayers: number;
}

export interface RawStandingRow {
  entry: number;
  entry_name: string;
  player_name: string;
  rank: number;
  last_rank: number | null;
  event_total: number;
  total: number;
}

export interface RawLeague {
  league: { id: number; name: string; created: string; start_event: number };
  standings: { has_next: boolean; page: number; results: RawStandingRow[] };
}

export interface RawHistoryRow {
  event: number;
  points: number;
  total_points: number;
  overall_rank: number | null;
  value: number;
  bank: number;
  event_transfers: number;
  event_transfers_cost: number;
  points_on_bench: number;
}

export interface RawHistory {
  current: RawHistoryRow[];
  chips: Array<{ name: string; event: number }>;
  past: Array<{ season_name: string; total_points: number; rank: number }>;
}

export interface RawPick {
  element: number;
  position: number;
  multiplier: number;
  is_captain: boolean;
  is_vice_captain: boolean;
}

export interface RawPicks {
  active_chip: string | null;
  automatic_subs: Array<{ element_in: number; element_out: number }>;
  picks: RawPick[];
}

export interface RawFixture {
  id: number;
  event: number | null;
  kickoff_time: string | null;
  team_h: number;
  team_a: number;
  team_h_score: number | null;
  team_a_score: number | null;
  started: boolean | null;
  finished: boolean;
  finished_provisional: boolean;
  minutes: number;
}

export interface RawEntry {
  id: number;
  name: string;
  player_first_name: string;
  player_last_name: string;
  player_region_name: string | null;
  summary_overall_rank: number | null;
  favourite_team: number | null;
}

/** player id -> { points, minutes } for one gameweek */
export type LivePoints = Record<number, { p: number; m: number }>;

/* ---------- fetchers ---------- */

// bootstrap-static is ~2 MB, too big for the fetch cache, so it is trimmed first and cached trimmed.
export const getBootstrap = unstable_cache(
  async (): Promise<Bootstrap> => {
    const raw = DEV_DIR
      ? await devRead<Record<string, unknown>>("bootstrap-static")
      : await get<Record<string, unknown>>("/bootstrap-static/", 0);
    const events = (raw.events as RawEvent[]).map((e) => ({
      id: e.id,
      name: e.name,
      deadline_time: e.deadline_time,
      average_entry_score: e.average_entry_score,
      highest_score: e.highest_score,
      finished: e.finished,
      data_checked: e.data_checked,
      is_current: e.is_current,
      is_next: e.is_next,
      top_element: e.top_element,
    }));
    const teams = (raw.teams as RawTeam[]).map((t) => ({
      id: t.id,
      name: t.name,
      short_name: t.short_name,
      code: t.code,
    }));
    const elements = (raw.elements as RawElement[]).map((e) => ({
      id: e.id,
      web_name: e.web_name,
      team: e.team,
      element_type: e.element_type,
      code: e.code,
      event_points: e.event_points,
      status: e.status,
    }));
    return { events, teams, elements, totalPlayers: Number(raw.total_players) || 0 };
  },
  ["fpl-bootstrap-v1", DEV_DIR ?? "live"],
  { revalidate: 120 },
);

export function getLeague(leagueId: number) {
  return DEV_DIR
    ? devRead<RawLeague>(`league-${leagueId}`)
    : get<RawLeague>(`/leagues-classic/${leagueId}/standings/`, 60);
}

export function getHistory(entryId: number) {
  return DEV_DIR
    ? devRead<RawHistory>(`entry-${entryId}-history`)
    : get<RawHistory>(`/entry/${entryId}/history/`, 60);
}

export function getEntry(entryId: number) {
  return DEV_DIR ? devRead<RawEntry>(`entry-${entryId}`) : get<RawEntry>(`/entry/${entryId}/`, 3600);
}

/** Picks never change once a gameweek has passed its deadline, so finished weeks cache for a day. */
export async function getPicks(entryId: number, eventId: number, settled: boolean): Promise<RawPicks | null> {
  try {
    return DEV_DIR
      ? await devRead<RawPicks>(`entry-${entryId}-picks-${eventId}`)
      : await get<RawPicks>(`/entry/${entryId}/event/${eventId}/picks/`, settled ? 86400 : 60);
  } catch {
    return null;
  }
}

export async function getFixtures(): Promise<RawFixture[]> {
  return DEV_DIR ? devRead<RawFixture[]>("fixtures") : get<RawFixture[]>("/fixtures/", 60);
}

const liveCache = new Map<string, ReturnType<typeof unstable_cache>>();

/** Live points per player for one gameweek, trimmed to what the site shows. */
export function getLive(eventId: number, settled: boolean): Promise<LivePoints> {
  const key = `${eventId}-${settled}`;
  let fn = liveCache.get(key);
  if (!fn) {
    fn = unstable_cache(
      async () => {
        const raw = DEV_DIR
            ? await devRead<{ elements: Array<{ id: number; stats: { total_points: number; minutes: number } }> }>(
                `event-${eventId}-live`,
              )
            : await get<{ elements: Array<{ id: number; stats: { total_points: number; minutes: number } }> }>(
                `/event/${eventId}/live/`,
                0,
              );
        const out: LivePoints = {};
        for (const el of raw.elements) out[el.id] = { p: el.stats.total_points, m: el.stats.minutes };
        return out;
      },
      ["fpl-live-v1", DEV_DIR ?? "live", String(eventId), String(settled)],
      { revalidate: settled ? 86400 : 60 },
    );
    liveCache.set(key, fn);
  }
  return (fn() as Promise<LivePoints>).catch(() => ({}) as LivePoints);
}
