const COLORS = ["#f2c14e", "#fff3b0", "#00ff87", "#04f5ff", "#ff2d87"];

/** A one-off burst of confetti; positions are fixed so server and client agree. */
export function Confetti({ count = 28 }: { count?: number }) {
  return (
    <div className="confetti" aria-hidden="true">
      {Array.from({ length: count }, (_, k) => {
        const left = (k * 37) % 100;
        const x = ((k * 53) % 120) - 60;
        const r = 360 + ((k * 97) % 540);
        return (
          <i
            key={k}
            style={
              {
                left: `${left}%`,
                background: COLORS[k % COLORS.length],
                "--x": `${x}px`,
                "--r": `${r}deg`,
                "--d": (k * 61) % 900,
              } as React.CSSProperties
            }
          />
        );
      })}
    </div>
  );
}

/** A news strip that never stops, written the way the group chat would put it. */
export function Breaking({ items }: { items: string[] }) {
  if (!items.length) return null;
  const run = items.map((t, k) => (
    <span key={k} className="flex items-center gap-2.5">
      <span className="h-1.5 w-1.5 rounded-full bg-pink" aria-hidden="true" />
      {t}
    </span>
  ));
  return (
    <section aria-label="آخر الأخبار" className="breaking reveal">
      <span className="breaking-label">عاجل</span>
      <div className="min-w-0 flex-1 overflow-hidden">
        <div className="breaking-track" aria-hidden="true">
          {run}
          {run}
        </div>
        <ul className="sr-only">
          {items.map((t, k) => (
            <li key={k}>{t}</li>
          ))}
        </ul>
      </div>
    </section>
  );
}
