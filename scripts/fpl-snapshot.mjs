// Pulls a raw FPL snapshot for one classic league into dev-data/ (used for local development only).
import { mkdir, writeFile } from "node:fs/promises";

const league = process.env.LEAGUE || "403186";
const base = "https://fantasy.premierleague.com/api";
const out = "dev-data";
await mkdir(out, { recursive: true });

async function get(path) {
  for (let i = 0; i < 4; i++) {
    const r = await fetch(base + path, { headers: { "user-agent": "Mozilla/5.0" } });
    if (r.ok) return r.json();
    await new Promise((res) => setTimeout(res, 1500 * (i + 1)));
  }
  throw new Error("failed " + path);
}
async function save(name, data) {
  await writeFile(`${out}/${name}.json`, JSON.stringify(data));
}

const bootstrap = await get("/bootstrap-static/");
await save("bootstrap-static", bootstrap);
await save("fixtures", await get("/fixtures/"));
const standings = await get(`/leagues-classic/${league}/standings/`);
await save(`league-${league}`, standings);
const current = bootstrap.events.find((e) => e.is_current) ?? bootstrap.events.filter((e) => e.finished).at(-1);
if (current) await save(`event-${current.id}-live`, await get(`/event/${current.id}/live/`));
for (const row of standings.standings.results) {
  await save(`entry-${row.entry}`, await get(`/entry/${row.entry}/`));
  const history = await get(`/entry/${row.entry}/history/`);
  await save(`entry-${row.entry}-history`, history);
  for (const h of history.current) {
    await save(`entry-${row.entry}-picks-${h.event}`, await get(`/entry/${row.entry}/event/${h.event}/picks/`));
  }
}
console.log("done", league, current?.id);
