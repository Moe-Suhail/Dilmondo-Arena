import type { GwView, LeagueState, Manager, PickView } from "@/lib/league";

export interface OwnedPlayer {
  player: PickView;
  owners: Manager[];
  captains: Manager[];
  points: number;
}

/** Who in the family started which player this week. */
export function familyOwnership(gw: GwView): OwnedPlayer[] {
  const map = new Map<number, OwnedPlayer>();
  for (const e of gw.entries) {
    for (const p of e.picks) {
      if (p.bench) continue;
      const row = map.get(p.id) ?? { player: p, owners: [], captains: [], points: p.points };
      row.owners.push(e.manager);
      if (p.captain) row.captains.push(e.manager);
      map.set(p.id, row);
    }
  }
  return [...map.values()].sort((a, b) => b.owners.length - a.owners.length || b.points - a.points);
}

/** Players only one manager started: the picks that can swing the week. */
export function differentials(gw: GwView): OwnedPlayer[] {
  if (gw.entries.length < 3) return [];
  return familyOwnership(gw)
    .filter((o) => o.owners.length === 1)
    .sort((a, b) => b.points * (b.captains.length ? 2 : 1) - a.points * (a.captains.length ? 2 : 1));
}

/** Captain choices grouped by player. */
export function captaincy(gw: GwView) {
  const map = new Map<number, { player: PickView; managers: Manager[] }>();
  for (const e of gw.entries) {
    if (!e.captain) continue;
    const row = map.get(e.captain.id) ?? { player: e.captain, managers: [] };
    row.managers.push(e.manager);
    map.set(e.captain.id, row);
  }
  return [...map.values()].sort((a, b) => b.managers.length - a.managers.length || b.player.scored - a.player.scored);
}

/** Points over the last `n` gameweeks. */
export function form(state: LeagueState, n = 3) {
  return state.managers
    .map((m) => {
      const last = m.history.slice(-n);
      return { manager: m, points: last.reduce((s, h) => s + h.net, 0), weeks: last };
    })
    .sort((a, b) => b.points - a.points);
}

export interface HeadToHead {
  a: Manager;
  b: Manager;
  aWins: number;
  bWins: number;
  draws: number;
  biggestA: { event: number; margin: number } | null;
  biggestB: { event: number; margin: number } | null;
  shared: PickView[];
  onlyA: PickView[];
  onlyB: PickView[];
}

export function headToHead(a: Manager, b: Manager, gw: GwView | null): HeadToHead {
  let aWins = 0;
  let bWins = 0;
  let draws = 0;
  let biggestA: HeadToHead["biggestA"] = null;
  let biggestB: HeadToHead["biggestB"] = null;
  for (const ha of a.history) {
    const hb = b.history.find((h) => h.event === ha.event);
    if (!hb) continue;
    const d = ha.net - hb.net;
    if (d > 0) {
      aWins++;
      if (!biggestA || d > biggestA.margin) biggestA = { event: ha.event, margin: d };
    } else if (d < 0) {
      bWins++;
      if (!biggestB || -d > biggestB.margin) biggestB = { event: ha.event, margin: -d };
    } else draws++;
  }
  const pa = gw?.entries.find((e) => e.manager.entry === a.entry)?.picks.filter((p) => !p.bench) ?? [];
  const pb = gw?.entries.find((e) => e.manager.entry === b.entry)?.picks.filter((p) => !p.bench) ?? [];
  const idsB = new Set(pb.map((p) => p.id));
  const idsA = new Set(pa.map((p) => p.id));
  return {
    a,
    b,
    aWins,
    bWins,
    draws,
    biggestA,
    biggestB,
    shared: pa.filter((p) => idsB.has(p.id)),
    onlyA: pa.filter((p) => !idsB.has(p.id)),
    onlyB: pb.filter((p) => !idsA.has(p.id)),
  };
}

/** Points a manager needs per remaining week, above the leader's average, to catch up. */
export function chaseRate(state: LeagueState, m: Manager) {
  const left = state.totalEvents - state.finishedEvents;
  if (left <= 0 || m.gapToLeader <= 0) return null;
  return Math.ceil(m.gapToLeader / left);
}
