const nf = new Intl.NumberFormat("ar-EG");

export function num(value: number | null | undefined): string {
  if (typeof value !== "number" || !Number.isFinite(value)) return "–";
  return nf.format(value);
}

export function signed(value: number): string {
  if (value === 0) return num(0);
  return value > 0 ? `+${num(value)}` : `−${num(Math.abs(value))}`;
}

/** "نقطة / نقطتان / نقاط" agreement for counts. */
export function points(value: number): string {
  const n = Math.abs(value);
  if (n === 1) return "نقطة واحدة";
  if (n === 2) return "نقطتان";
  if (n >= 3 && n <= 10) return `${num(value)} نقاط`;
  return `${num(value)} نقطة`;
}

export function players(value: number): string {
  if (value === 1) return "لاعب واحد";
  if (value === 2) return "لاعبان";
  if (value >= 3 && value <= 10) return `${num(value)} لاعبين`;
  return `${num(value)} لاعباً`;
}

export function weeks(value: number): string {
  if (value === 0) return "ولا جولة";
  if (value === 1) return "جولة واحدة";
  if (value === 2) return "جولتين";
  if (value >= 3 && value <= 10) return `${num(value)} جولات`;
  return `${num(value)} جولة`;
}

export function compactRank(value: number | null | undefined): string {
  if (!value) return "–";
  if (value >= 1_000_000) return `${new Intl.NumberFormat("ar-EG", { maximumFractionDigits: 1 }).format(value / 1_000_000)} مليون`;
  if (value >= 1000) return `${new Intl.NumberFormat("ar-EG", { maximumFractionDigits: 0 }).format(value / 1000)} ألف`;
  return num(value);
}

export function gwLabel(id: number) {
  return `الجولة ${num(id)}`;
}

export const CHIP_NAMES: Record<string, string> = {
  wildcard: "تغيير الفريق كله",
  freehit: "فريق لجولة واحدة",
  bboost: "الدكة تلعب",
  "3xc": "الكابتن ×٣",
  manager: "المدرب",
};

export function chipName(chip: string | null | undefined) {
  if (!chip) return null;
  return CHIP_NAMES[chip] ?? chip;
}

const TEAM_AR: Record<string, string> = {
  ARS: "آرسنال",
  AVL: "أستون فيلا",
  BOU: "بورنموث",
  BRE: "برينتفورد",
  BHA: "برايتون",
  BUR: "بيرنلي",
  CHE: "تشيلسي",
  COV: "كوفنتري",
  CRY: "كريستال بالاس",
  EVE: "إيفرتون",
  FUL: "فولهام",
  HUL: "هال سيتي",
  IPS: "إبسويتش",
  LEE: "ليدز",
  LEI: "ليستر",
  LIV: "ليفربول",
  MCI: "مانشستر سيتي",
  MUN: "مانشستر يونايتد",
  NEW: "نيوكاسل",
  NFO: "نوتنغهام فورست",
  SHU: "شيفيلد يونايتد",
  SOU: "ساوثهامبتون",
  SUN: "سندرلاند",
  TOT: "توتنهام",
  WHU: "وست هام",
  WOL: "وولفرهامبتون",
};

export function teamAr(shortName: string, fallback?: string) {
  return TEAM_AR[shortName] ?? fallback ?? shortName;
}

export function initials(name: string) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join(" ");
}
