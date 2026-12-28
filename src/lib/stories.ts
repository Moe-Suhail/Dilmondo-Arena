import type { GwEntryView, GwView, LeagueState, Manager } from "@/lib/league";
import { num, players, points } from "@/lib/format";

/*
 * The site's voice: the family group chat that keeps score and forgets nothing.
 * Every line is picked from the numbers.
 */

/** Wrap a Latin player name so it doesn't drag the Arabic punctuation around. */
const iso = (s: string) => `\u2068${s}\u2069`;

function pick<T>(items: T[], seed: number): T {
  return items[Math.abs(seed) % items.length];
}

/** One line about the title race. */
export function headline(state: LeagueState): string {
  const [first, second] = state.managers;
  if (!first) return "";
  if (!second) return `${first.short} وحده في الدوري. بطل بالتزكية لحدي هسي.`;
  const gap = first.total - second.total;
  const seed = state.current?.id ?? 0;

  if (state.seasonEnded && gap === 0) {
    return `الموسم خلص و${first.short} و${second.short} نفس النقاط. محتاجين حَكَم من برّه العيلة.`;
  }
  if (state.seasonEnded) {
    return `${first.short} بطل ${state.leagueName} بفارق ${points(gap)}، و${second.short} بيقول الموسم الجاي غير.`;
  }
  if (gap === 0) return `${first.short} و${second.short} نفس النقاط بالضبط. القروب ما حينوم الليلة.`;
  if (first.movement > 0 && first.lastRank) {
    const old = state.managers.find((m) => m.rank === first.lastRank)?.short ?? "منافسه";
    return pick(
      [
        `${first.short} شال الصدارة من ${old} بفارق ${points(gap)}، و${old} لسه بيراجع التشكيلة.`,
        `تغيير في القمة: ${first.short} فوق، و${old} نزل درجة وبيفتش على مبرر.`,
      ],
      seed,
    );
  }
  if (gap <= 10) {
    return pick(
      [
        `${first.short} متقدم بـ${points(gap)} بس. كابتن واحد غلط والكرسي بيتغير.`,
        `الفرق ${points(gap)} بين ${first.short} و${second.short}. دي ما صدارة، دي استراحة.`,
      ],
      seed,
    );
  }
  if (gap <= 30) return `${first.short} فوق بـ${points(gap)}، و${second.short} قريب لدرجة إنه سامع نَفَسه.`;
  if (gap <= 70) return `${first.short} مرتاح فوق بـ${points(gap)}. الباقين رسمياً بيتنافسوا على المركز التاني.`;
  return `${first.short} بعيد بـ${points(gap)}. الدوري خلص عنده، والباقين لسه ما عرفوا.`;
}

/**
 * Candidate tags for one manager, best fit first. Judged on the table (places
 * gained or lost, distance to the top and to the next man up) before the latest
 * round, and the round only counts once it's finished and only against how the
 * rest of the league did that week, never against a fixed number.
 */
function tagOptions(m: Manager, all: Manager[], roundDone: boolean): string[] {
  const n = all.length;
  const out: string[] = [];
  const scores = all.map((x) => x.gwPoints).sort((a, b) => a - b);
  const mid = scores.length ? (scores[(scores.length - 1) >> 1] + scores[scores.length >> 1]) / 2 : 0;
  const topWeek = roundDone && n > 2 && m.gwPoints === scores.at(-1) && m.gwPoints - mid >= 10;
  const lowWeek = roundDone && n > 2 && m.gwPoints === scores[0] && mid - m.gwPoints >= 12;
  const gapUp = m.gapToNext ?? 0;

  if (m.rank === 1) {
    const second = all.find((x) => x.rank === 2);
    const lead = second ? m.total - second.total : 0;
    if (m.movement > 0) out.push("قعد في الكرسي");
    if (second && lead <= 10) out.push("الكرسي بيهتز");
    out.push("ماسك الكأس", "سيد الجدول");
    return out;
  }

  const last = n > 2 && m.rank === n;
  const chasing = m.movement >= 0 && m.gapToLeader <= 40;
  const closingIn = gapUp > 0 && gapUp <= 6;

  // Climbers and anyone breathing down the leader's neck come first.
  if (m.movement >= 2) out.push("طالع زي الصاروخ");
  if (m.movement >= 1 && m.gapToLeader <= 40) out.push("متألق وبيهدد", "عينه على الصدارة");
  if (m.gapToLeader <= 15) out.push("على بُعد كابتن");
  if (chasing && closingIn) out.push("متألق وبيهدد", "قرّب يقلبها");
  if (chasing) out.push("عينه على الصدارة", "متألق وبيهدد", "قرّب يقلبها");
  if (m.movement >= 1) out.push(last ? "بيحاول يطلع" : "ماشي لقدّام");
  if (topWeek) out.push("الجولة دي حقّته");

  // Bad news only for people who actually dropped or had the worst week.
  if (last) out.push("القاع التاريخي");
  if (m.movement <= -2) out.push("سقوط حر");
  if (m.movement === -1) out.push("اتزحلق شوية");
  if (lowWeek) out.push("جولة للنسيان");

  if (m.gapToLeader > 120) out.push("خارج التغطية");
  else if (m.gapToLeader > 70) out.push("محتاج معجزة");
  if (closingIn) out.push("قرّب يقلبها");
  out.push("ماسك مكانه", "في الزحمة", "ساكت وبيدبّر");
  return out;
}

/**
 * Tags for the whole table at once, so two rows don't end up wearing the same
 * one. Higher places pick first.
 */
/** Managers who share their points total with someone else, grouped by total. */
export function tiedGroups(state: LeagueState): Manager[][] {
  const byTotal = new Map<number, Manager[]>();
  for (const m of state.managers) byTotal.set(m.total, [...(byTotal.get(m.total) ?? []), m]);
  return [...byTotal.values()].filter((g) => g.length > 1);
}

/** True when this manager is level on points with at least one other. */
export function isTied(m: Manager, state: LeagueState): boolean {
  return tiedGroups(state).some((g) => g.includes(m));
}

const COUNT_WORD: Record<number, string> = { 3: "التلاتة", 4: "الأربعة", 5: "الخمسة" };

/** One caption shared by everyone in a tie, so the rows read as one fight. */
function tieTag(group: Manager[], n: number): string {
  const ranks = group.map((m) => m.rank);
  if (Math.min(...ranks) === 1) return "الصدارة مقسومة";
  if (n > 2 && Math.max(...ranks) === n) return "القاع بالشراكة";
  if (group.length === 2) return "راس براس";
  return COUNT_WORD[group.length] ? `معركة ${COUNT_WORD[group.length]}` : "الكل في نفس النقطة";
}

/**
 * Tags for the whole table at once, so two rows don't end up wearing the same
 * one. Higher places pick first. Managers level on points share one tie tag.
 */
export function roastTags(state: LeagueState): Map<number, string> {
  const all = state.managers;
  const roundDone = state.current?.state !== "live";
  const used = new Set<string>();
  const out = new Map<number, string>();
  for (const g of tiedGroups(state)) {
    const tag = tieTag(g, all.length);
    used.add(tag);
    for (const m of g) out.set(m.entry, tag);
  }
  for (const m of [...all].sort((a, b) => a.rank - b.rank)) {
    if (out.has(m.entry)) continue;
    const options = tagOptions(m, all, roundDone);
    const tag = options.find((t) => !used.has(t)) ?? options[0];
    used.add(tag);
    out.set(m.entry, tag);
  }
  return out;
}

/** A short tag for where someone stands, the way the group would put it. */
export function roastTag(m: Manager, state: LeagueState): string {
  return roastTags(state).get(m.entry) ?? "";
}

/** One line under someone's gameweek. Empty when there's nothing worth saying. */
export function gwLine(e: GwEntryView, gw: GwView): string {
  const live = gw.event.state === "live";
  const best = gw.entries[0];
  const worst = gw.entries.at(-1);
  const cap = e.captain;
  if (e.chip === "bboost" && !live && e.benchPoints <= 4) return `خلّى الدكة تلعب، والدكة جابت ${num(e.benchPoints)}. استثمار عظيم.`;
  if (e.chip === "3xc" && cap && !live && cap.points <= 3) return `كابتن ×٣ على ${iso(cap.name)} وجاب ${num(cap.scored)}. التوكّل كويس برضو.`;
  if (e.chip === "freehit" && !live) return e === best ? "عمل فريق لجولة واحدة ونجح. المرة دي بس." : "عمل فريق لجولة واحدة، والنتيجة بتتكلم براها.";
  if (e.chip === "wildcard") return "غيّر الفريق كله مرة واحدة. نشوف.";
  if (e.cost >= 8) return `دفع ${num(e.cost)} نقاط تبديلات. الفانتازي ما فيها تقسيط.`;
  if (cap && !live && cap.points <= 2) return `الكابتن ${iso(cap.name)} كان في مهمة رسمية برّه الملعب.`;
  if (e === best && !live && gw.entries.length > 1) return "أعلى نتيجة في الجولة. خلّوه يتكلم الأسبوع ده.";
  if (e === worst && !live && gw.entries.length > 1) return "أقل نتيجة. الأحسن ما يفتح القروب الليلة.";
  if (e.benchPoints >= 12) return `${num(e.benchPoints)} نقطة في الدكة. الاحتياط لعب أحسن من الأساسيين.`;
  if (live && e.yetToPlay >= 4) return `فاضل ليه ${players(e.yetToPlay)}. لسه بيحلم.`;
  if (live && e.yetToPlay === 0) return "لاعبينه كلهم خلصوا. الباقي على الله.";
  if (cap && cap.scored >= 20) {
    return pick(
      [
        `${iso(cap.name)} شال الكابتن على ضهره.`,
        `اختار ${iso(cap.name)} كابتن وطلع صاح. نادراً ما بتحصل.`,
        `${num(cap.scored)} من الكابتن بس. الباقي تفاصيل.`,
      ],
      e.manager.entry + gw.event.id,
    );
  }
  return "";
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
    label: done ? "ملك الجولة" : "فوق لحدي هسي",
    manager: best.manager,
    value: num(best.net),
    note: best.captain ? `بفضل ${iso(best.captain.name)}` : best.manager.teamName,
  });

  const worst = entries.at(-1)!;
  if (worst !== best) {
    out.push({
      key: "worst",
      label: done ? "قاع الجولة" : "تحت لحدي هسي",
      manager: worst.manager,
      value: num(worst.net),
      note: worst.cost
        ? `ومنها خصم ${num(worst.cost)}. ما شاء الله`
        : !done && worst.yetToPlay
          ? `فاضل ليه ${players(worst.yetToPlay)} متعلق فيهم`
          : "مطلوب للتحقيق في القروب",
    });
  }

  const bench = [...entries].sort((a, b) => b.benchPoints - a.benchPoints)[0];
  if (bench && bench.benchPoints >= 6 && bench.chip !== "bboost") {
    out.push({
      key: "bench",
      label: "أغلى دكة",
      manager: bench.manager,
      value: num(bench.benchPoints),
      note: "نقاط قاعدة تتفرج",
    });
  }

  const captains = entries.filter((e) => e.captain);
  if (captains.length) {
    const top = [...captains].sort((a, b) => b.captain!.scored - a.captain!.scored)[0];
    const flop = [...captains].sort((a, b) => a.captain!.scored - b.captain!.scored)[0];
    if (done && flop !== top && flop.captain!.scored <= 4) {
      out.push({
        key: "flop",
        label: "كابتن خذله",
        manager: flop.manager,
        value: num(flop.captain!.scored),
        note: `${iso(flop.captain!.name)}، شكراً على المجهود`,
      });
    } else {
      out.push({
        key: "captain",
        label: "أحسن كابتن",
        manager: top.manager,
        value: num(top.captain!.scored),
        note: iso(top.captain!.name),
      });
    }
  }

  return out.slice(0, 4);
}

export function whatsappText(state: LeagueState, gw: GwView | null): string {
  const cur = state.current;
  const live = cur?.state === "live";
  const lines = [`*ترتيب ${state.leagueName}*`];
  if (cur) lines.push(live ? `الجولة ${num(cur.id)} لسه شغالة، الأرقام بتتغير` : `بعد الجولة ${num(cur.id)}`);
  lines.push("");

  const top = state.managers[0]?.total ?? 0;
  for (const m of state.managers) {
    const move = m.movement > 0 ? `  ▲${num(m.movement)}` : m.movement < 0 ? `  ▼${num(-m.movement)}` : "";
    const gap = m.rank === 1 ? "المتصدر" : `ورا الأول بـ${num(top - m.total)}`;
    lines.push(`*${num(m.rank)}. ${m.short}*${move}`);
    lines.push(`${m.teamName} · ${num(m.total)} نقطة · الجولة ${num(m.gwPoints)} · ${gap}`);
    lines.push("");
  }

  if (gw?.entries[0]) lines.push(`${live ? "فوق في الجولة لحدي هسي" : "ملك الجولة"}: *${gw.entries[0].manager.short}* بـ${num(gw.entries[0].net)} نقطة`);
  const last = state.managers.at(-1);
  if (last && state.managers.length > 2) lines.push(`في القاع: ${last.short}`);
  // A new link each round, so WhatsApp fetches a fresh preview instead of an old cached one.
  lines.push("", "التفاصيل كلها هنا:", `https://dilmondo.moadil.com/${cur ? `?gw=${cur.id}` : ""}`);
  return lines.join("\n");
}

/** A two-line season verdict for a manager page, from their own history. */
export function managerVerdict(m: Manager, state: LeagueState): string[] {
  const h = m.history;
  if (h.length < 3) return [];
  const out: string[] = [];
  const hits = h.reduce((s, r) => s + r.cost, 0);
  const bench = h.reduce((s, r) => s + r.bench, 0);
  const worst = [...h].sort((a, b) => a.net - b.net)[0];
  const best = [...h].sort((a, b) => b.net - a.net)[0];

  out.push(`${roastTag(m, state)}. أحسن جولة ليه ${gwName(best.event)} بـ${num(best.net)}، وأسوأها ${gwName(worst.event)} بـ${num(worst.net)} وما حد نسيها.`);
  if (bench >= 40) out.push(`ساب ${num(bench)} نقطة في الدكة الموسم ده. الاحتياط عنده أحسن من فرق ناس.`);
  else if (hits >= 16) out.push(`دفع ${num(hits)} نقطة تبديلات لحدي هسي. ما بيعرف الصبر.`);
  else if (m.gwWins >= 3) out.push(`كسب ${num(m.gwWins)} جولات. بيحب الأضواء.`);
  else if (m.gwWins === 0 && h.length >= 5) out.push("لسه ما كسب ولا جولة. الأمل موجود، نظرياً.");
  return out;
}

function gwName(id: number): string {
  return `الجولة ${num(id)}`;
}

/** Short items for the breaking-news strip on the home page. */
export function breakingNews(state: LeagueState, gw: GwView | null): string[] {
  const out: string[] = [];
  const ms = state.managers;
  if (!ms.length) return out;

  if (gw?.entries.length) {
    const best = gw.entries[0];
    const worst = gw.entries.at(-1)!;
    const live = gw.event.state === "live";
    out.push(`${best.manager.short} ${live ? "فوق في الجولة لحدي هسي" : "ملك الجولة"} بـ${num(best.net)} نقطة`);
    if (worst !== best) out.push(`${worst.manager.short} جاب ${num(worst.net)} بس. مصادر قريبة بتقول إنه قافل النت`);
    const capFlop = gw.entries.find((e) => e.captain && !live && e.captain.points <= 2);
    if (capFlop) out.push(`كابتن ${capFlop.manager.short} ${iso(capFlop.captain!.name)} ما ظهر. البحث جاري`);
    const bench = [...gw.entries].sort((a, b) => b.benchPoints - a.benchPoints)[0];
    if (bench.benchPoints >= 8) out.push(`${num(bench.benchPoints)} نقطة قاعدة في دكة ${bench.manager.short}`);
    for (const e of gw.entries) if (e.cost >= 8) out.push(`${e.manager.short} دفع ${num(e.cost)} نقاط تبديلات. الإدارة بتراجع القرار`);
  }
  for (const g of tiedGroups(state)) {
    const who = g.map((m) => m.short).join(" و");
    out.push(`${who} متعادلين على ${num(g[0].total)} نقطة. الجولة الجاية بتفرز الكيمان`);
  }
  const riser = ms.find((m) => m.movement >= 2);
  if (riser) out.push(`${riser.short} طالع ${num(riser.movement)} مراكز مرة واحدة`);
  const faller = ms.find((m) => m.movement <= -2);
  if (faller) out.push(`${faller.short} نزل ${num(-faller.movement)} مراكز. ما في تعليق رسمي`);
  const last = ms.at(-1)!;
  if (ms.length > 2) out.push(`${last.short} ثابت في القاع. على الأقل في حاجة ثابتة`);
  return out;
}
