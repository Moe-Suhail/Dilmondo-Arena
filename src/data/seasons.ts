/*
 * Finished Dilmondo seasons. FPL drops old leagues when a season closes,
 * so the final tables are kept here.
 */

export interface PastSeason {
  season: string;
  league: string;
  rows: Array<{ fplName: string; team: string; total: number; lastGw: number }>;
}

export const PAST_SEASONS: PastSeason[] = [
  {
    season: "2025/26",
    league: "Dilmondo 7th",
    rows: [
      { fplName: "Mohammed Adil", team: "Abu kalam ☆°•", total: 2223, lastGw: 54 },
      { fplName: "Mohamed Adil J", team: "Arkab Alzalat", total: 2198, lastGw: 56 },
      { fplName: "Gamalelden A M Ahmed", team: "Gamal", total: 2138, lastGw: 73 },
      { fplName: "Moayad I", team: "Fulcurm FC", total: 2079, lastGw: 54 },
      { fplName: "Hamada Saif", team: "HA MA DA FC", total: 2011, lastGw: 38 },
      { fplName: "Maaz Adil", team: "Jghim", total: 1885, lastGw: 52 },
      { fplName: "Abdo Saifaldeen", team: "AlsAmAk", total: 1756, lastGw: 44 },
      { fplName: "Moayad Adil", team: "Restored", total: 1481, lastGw: 29 },
    ],
  },
];

export const LEAGUE_ID = Number(process.env.FPL_LEAGUE_ID) || 6841;
export const CURRENT_SEASON = "2026/27";
