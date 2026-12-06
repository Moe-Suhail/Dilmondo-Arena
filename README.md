# Dilmondo

Arabic site for the family Fantasy Premier League league (Dilmondo 8th, league 6841 in 2026/27).

Everything on the site comes from the public FPL API, read on the server and cached for about a minute.
There is no database: member names and photos live in `src/data/members.ts`, finished seasons in `src/data/seasons.ts`.

## Run locally

```bash
npm install
npm run dev
```

Set `FPL_DEV_DATA=1` to read saved API responses from `dev-data/` instead of calling FPL.

## New season checklist

1. Put the new league id in `FPL_LEAGUE_ID` (or change the default in `src/data/seasons.ts`).
2. Add the finished season's final table to `PAST_SEASONS`.
3. Add any new member to `MEMBERS`, matched by their FPL manager name.
