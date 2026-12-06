/*
 * Each manager gets a club-style crest built from their FPL team name:
 * a shield in their colour, a kit pattern picked from the name, and a monogram.
 * A real photo, where we have one, sits on top.
 */

const SIZES = { sm: 32, md: 40, lg: 56, xl: 88 } as const;

function hash(text: string) {
  let h = 2166136261;
  for (const ch of text) h = Math.imul(h ^ ch.codePointAt(0)!, 16777619);
  return Math.abs(h);
}

function monogram(team: string) {
  const words = team
    .replace(/[^\p{L}\p{N}\s]/gu, " ")
    .split(/\s+/)
    .filter(Boolean)
    .filter((w) => !/^(fc|cf|afc)$/i.test(w));
  if (!words.length) return "?";
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
  return (words[0][0] + words[1][0]).toUpperCase();
}

const PATTERNS = ["stripes", "hoops", "sash", "halves", "chevron", "quarters"] as const;

export function Crest({ team, color, size }: { team: string; color: string; size: number }) {
  const h = hash(team);
  const pattern = PATTERNS[h % PATTERNS.length];
  const id = `c${h.toString(36)}`;
  const mono = monogram(team);
  const dark = "#140c30";
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true">
      <defs>
        <clipPath id={`${id}-clip`}>
          <path d="M32 4 54 11v19c0 15-9.5 25-22 30C19.5 55 10 45 10 30V11Z" />
        </clipPath>
        <linearGradient id={`${id}-g`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fff" stopOpacity="0.25" />
          <stop offset="0.6" stopColor="#fff" stopOpacity="0" />
        </linearGradient>
      </defs>
      <rect width="64" height="64" rx="32" fill={dark} />
      <g clipPath={`url(#${id}-clip)`}>
        <rect width="64" height="64" fill={color} />
        {pattern === "stripes" ? [14, 26, 38, 50].map((x) => <rect key={x} x={x} width="6" height="64" fill={dark} opacity="0.55" />) : null}
        {pattern === "hoops" ? [14, 28, 42].map((y) => <rect key={y} y={y} width="64" height="7" fill={dark} opacity="0.55" />) : null}
        {pattern === "sash" ? <path d="M0 18 18 0h12L0 30Z M8 64 64 8v14L22 64Z" fill={dark} opacity="0.5" /> : null}
        {pattern === "halves" ? <rect x="32" width="32" height="64" fill={dark} opacity="0.5" /> : null}
        {pattern === "chevron" ? <path d="M0 22 32 40 64 22v12L32 52 0 34Z" fill={dark} opacity="0.5" /> : null}
        {pattern === "quarters" ? (
          <>
            <rect width="32" height="32" fill={dark} opacity="0.5" />
            <rect x="32" y="32" width="32" height="32" fill={dark} opacity="0.5" />
          </>
        ) : null}
        <rect width="64" height="64" fill={`url(#${id}-g)`} />
      </g>
      <path
        d="M32 4 54 11v19c0 15-9.5 25-22 30C19.5 55 10 45 10 30V11Z"
        fill="none"
        stroke="#fff"
        strokeOpacity="0.85"
        strokeWidth="2"
      />
      <text
        x="32"
        y="35"
        textAnchor="middle"
        dominantBaseline="middle"
        fontFamily="Alexandria Variable, sans-serif"
        fontWeight="800"
        fontSize={mono.length > 1 ? 17 : 22}
        fill="#fff"
        stroke={dark}
        strokeWidth="3"
        paintOrder="stroke"
        direction="ltr"
      >
        {mono}
      </text>
    </svg>
  );
}

export function Avatar({
  name,
  team,
  photo,
  color,
  size = "md",
  ring = false,
}: {
  name: string;
  team?: string;
  photo?: string | null;
  color: string;
  size?: keyof typeof SIZES;
  ring?: boolean;
}) {
  const px = SIZES[size];
  return (
    <span
      className="relative inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full"
      style={{
        width: px,
        height: px,
        boxShadow: ring ? `0 0 0 2px var(--color-night), 0 0 0 4px ${color}` : undefined,
      }}
      aria-hidden="true"
    >
      {photo ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={photo} alt="" width={px} height={px} className="h-full w-full object-cover" decoding="async" />
      ) : (
        <Crest team={team || name} color={color} size={px} />
      )}
    </span>
  );
}
