/*
 * Who is who in the family league. FPL gives new team ids every season,
 * so members are matched on the manager's FPL name (and any old aliases).
 */

export interface MemberProfile {
  slug: string;
  name: string; // full Arabic name
  short: string; // what the family calls them
  nickname?: string;
  photo?: string;
  color: string;
  fplNames: string[]; // lower-case FPL manager names this person has used
}

export const MEMBERS: MemberProfile[] = [
  {
    slug: "mohammed-adil",
    name: "محمد عادل حسن طه",
    short: "محمد طه",
    nickname: "معالي الأسطورة",
    photo: "/people/mohammed-adil.jpg",
    color: "#e2b33c",
    fplNames: ["mohammed adil"],
  },
  {
    slug: "mohamed-abdelkader",
    name: "محمد جلال",
    short: "محمد جلال",
    color: "#4cc3ff",
    photo: "/people/mohamed-galal.jpg",
    fplNames: ["mohamed adil j"],
  },
  {
    slug: "gamal",
    name: "جمال عبد الرحمن",
    short: "جمال",
    color: "#3ddc97",
    photo: "/people/gamal.jpg",
    fplNames: ["gamalelden a m ahmed"],
  },
  {
    slug: "moayad",
    name: "مؤيد عادل",
    short: "مؤيد",
    color: "#b28dff",
    fplNames: ["moayad i"],
  },
  {
    slug: "mohamed-saif",
    name: "محمد سيف",
    short: "محمد سيف",
    color: "#ff8a5c",
    photo: "/people/mohamed-saif.jpg",
    fplNames: ["hamada saif"],
  },
  {
    slug: "abdelrahman",
    name: "عبد الرحمن سيف الدين",
    short: "عبد الرحمن",
    color: "#ff6b9a",
    fplNames: ["abdo saifaldeen"],
  },
  // Played in earlier seasons
  { slug: "maaz", name: "معاذ عادل", short: "معاذ", color: "#8fd14f", fplNames: ["maaz adil"] },
  {
    slug: "moayad-adil",
    name: "مؤيد عادل",
    short: "مؤيد عادل",
    color: "#9aa5b8",
    fplNames: ["moayad adil"],
  },
];

const byName = new Map(MEMBERS.flatMap((m) => m.fplNames.map((n) => [n, m] as const)));

export function memberForFplName(fplName: string): MemberProfile | null {
  return byName.get(fplName.trim().toLowerCase()) ?? null;
}

export function memberBySlug(slug: string): MemberProfile | null {
  return MEMBERS.find((m) => m.slug === slug) ?? null;
}
