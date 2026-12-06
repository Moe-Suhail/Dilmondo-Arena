import type { GwView, LeagueState, Manager } from "@/lib/league";
import { num, players, points } from "@/lib/format";

/** One line about the title race, written from the numbers on the table. */
export function headline(state: LeagueState): string {
  const [first, second] = state.managers;
  if (!first) return "";
  if (!second) return `${first.short} وحده في الدوري حتى الآن.`;
  const gap = first.total - second.total;

  if (state.seasonEnded && gap === 0) {
    return `انتهى الموسم و${first.short} و${second.short} متساويان في النقاط على القمة.`;
  }
  if (state.seasonEnded) {
    return `${first.short} بطل ${state.leagueName} بفارق ${points(gap)} عن ${second.short}.`;
  }
  if (gap === 0) return `${first.short} و${second.short} متساويان في القمة. الجولة القادمة تفصل بينهما.`;
  if (first.movement > 0 && first.lastRank) {
    return `${first.short} انتزع الصدارة من ${state.managers.find((m) => m.rank === first.lastRank)?.short ?? "منافسه"} هذه الجولة، والفارق ${points(gap)}.`;
  }
  if (gap <= 10) return `الصدارة على المحك: ${first.short} متقدم على ${second.short} بـ${points(gap)} فقط.`;
  if (gap <= 30) return `${first.short} في المقدمة بـ${points(gap)}، و${second.short} قريب بما يكفي ليقلق.`;
  return `${first.short} يبتعد في الصدارة بفارق ${points(gap)} عن ${second.short}.`;
}

export interface Highlight {
  key: string;
  label: string;
  manager: Manager;
  value: string;
  note: string;
}

export function gwHighlights(gw: GwView): Highlight[] {
  const out: Highlight[] = [];
  const done = gw.event.state !== "live";
  const entries = gw.entries;
  if (!entries.length) return out;

  const best = entries[0];
  out.push({
    key: "best",
    label: done ? "نجم الجولة" : "الأعلى حتى الآن",
    manager: best.manager,
    value: num(best.net),
    note: best.captain ? `كابتنه ${best.captain.name}` : best.manager.teamName,
  });

  const worst = entries.at(-1)!;
  if (worst !== best) {
    out.push({
      key: "worst",
      label: done ? "أقل نتيجة" : "الأقل حتى الآن",
      manager: worst.manager,
      value: num(worst.net),
      note: worst.cost ? `منها خصم ${num(worst.cost)} على التبديلات` : worst.yetToPlay && !done ? `بقي له ${players(worst.yetToPlay)}` : "تُنسى وتُطوى",
    });
  }

  const bench = [...entries].sort((a, b) => b.benchPoints - a.benchPoints)[0];
  if (bench && bench.benchPoints >= 6 && bench.chip !== "bboost") {
    out.push({
      key: "bench",
      label: "نقاط ضاعت على الدكة",
      manager: bench.manager,
      value: num(bench.benchPoints),
      note: "كانت كافية لتغيير ليلته",
    });
  }

  const captains = entries.filter((e) => e.captain);
  if (captains.length) {
    const bestCap = [...captains].sort((a, b) => b.captain!.scored - a.captain!.scored)[0];
    out.push({
      key: "captain",
      label: "أفضل كابتن",
      manager: bestCap.manager,
      value: num(bestCap.captain!.scored),
      note: bestCap.captain!.name,
    });
  }

  return out;
}

export function whatsappText(state: LeagueState, gw: GwView | null): string {
  const lines = [`ترتيب ${state.leagueName}${state.current ? ` بعد الجولة ${num(state.current.id)}` : ""}:`];
  for (const m of state.managers) {
    lines.push(`${num(m.rank)}. ${m.short}: ${num(m.total)} (${num(m.gwPoints)} هذه الجولة)`);
  }
  if (gw?.entries[0]) lines.push("", `أعلى نتيجة: ${gw.entries[0].manager.short} بـ${num(gw.entries[0].net)}`);
  lines.push("", "https://dilmondo.moadil.com");
  return lines.join("\n");
}
