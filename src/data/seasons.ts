/*
 * Finished Dilmondo seasons. FPL drops old leagues when a season closes,
 * so the final tables are kept here.
 */

export interface PastSeason {
  season: string;
  league: string;
  /**
   * Older seasons were rebuilt from each current manager's FPL season totals
   * (entry history), so anyone who has since left the league is missing.
   */
  rebuilt?: boolean;
  rows: Array<{ fplName: string; team?: string; total: number; lastGw?: number }>;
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
  {
    season: "2024/25",
    league: "Dilmondo 6th",
    rebuilt: true,
    rows: [
      { fplName: "Mohamed Adil J", total: 2431 },
      { fplName: "Hamada Saif", total: 2271 },
      { fplName: "Abdo Saifaldeen", total: 2261 },
      { fplName: "Mohammed Adil", total: 2251 },
    ],
  },
  {
    season: "2023/24",
    league: "Dilmondo 5th",
    rebuilt: true,
    rows: [
      { fplName: "Mohamed Adil J", total: 2308 },
      { fplName: "Mohammed Adil", total: 2226 },
      { fplName: "Hamada Saif", total: 1276 },
    ],
  },
  {
    season: "2022/23",
    league: "Dilmondo 4th",
    rebuilt: true,
    rows: [
      { fplName: "Hamada Saif", total: 2343 },
      { fplName: "Mohamed Adil J", total: 2334 },
      { fplName: "Mohammed Adil", total: 2305 },
      { fplName: "Abdo Saifaldeen", total: 2090 },
    ],
  },
  {
    season: "2021/22",
    league: "Dilmondo 3rd",
    rebuilt: true,
    rows: [
      { fplName: "Mohamed Adil J", total: 2296 },
      { fplName: "Mohammed Adil", total: 2176 },
      { fplName: "Hamada Saif", total: 2002 },
    ],
  },
  {
    season: "2020/21",
    league: "Dilmondo 2nd",
    rebuilt: true,
    rows: [
      { fplName: "Mohamed Adil J", total: 2218 },
      { fplName: "Mohammed Adil", total: 2127 },
      { fplName: "Hamada Saif", total: 2045 },
    ],
  },
  {
    season: "2019/20",
    league: "Dilmondo 1st",
    rebuilt: true,
    rows: [
      { fplName: "Hamada Saif", total: 2043 },
      { fplName: "Mohammed Adil", total: 2013 },
      { fplName: "Mohamed Adil J", total: 1964 },
    ],
  },
];

export const LEAGUE_ID = Number(process.env.FPL_LEAGUE_ID) || 6841;
export const CURRENT_SEASON = "2026/27";
