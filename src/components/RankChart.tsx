import type { Manager } from "@/lib/league";
import { RankRace, type RaceRow } from "@/components/RankRace";

/** League position after each gameweek, with one manager picked out at a time. */
export function RankChart({ managers, highlight }: { managers: Manager[]; highlight?: number }) {
  const rows: RaceRow[] = [...managers]
    .sort((a, b) => a.rank - b.rank)
    .map((m) => ({
      entry: m.entry,
      short: m.short,
      teamName: m.teamName,
      color: m.color,
      photo: m.photo,
      rank: m.rank,
      path: m.history.map((h) => ({ event: h.event, rank: h.leagueRank })),
    }));
  if (rows.length < 2 || Math.max(...rows.map((r) => r.path.length)) < 2) return null;
  return <RankRace rows={rows} initial={highlight ?? rows[0].entry} />;
}
