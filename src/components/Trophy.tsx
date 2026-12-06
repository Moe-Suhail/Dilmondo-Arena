/** The league cup: gold, gently bobbing, with a glint and a few sparkles. */
export function Trophy({ size = 30 }: { size?: number }) {
  return (
    <span className="trophy relative inline-block" style={{ width: size, height: size }} aria-hidden="true">
      <svg viewBox="0 0 48 48" width={size} height={size} className="trophy-cup">
        <defs>
          <linearGradient id="cup-gold" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#fff3b0" />
            <stop offset="0.45" stopColor="#f2c14e" />
            <stop offset="1" stopColor="#b7791f" />
          </linearGradient>
          <linearGradient id="cup-shade" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor="#000" stopOpacity="0" />
            <stop offset="1" stopColor="#000" stopOpacity="0.25" />
          </linearGradient>
        </defs>
        <path d="M14 7h20v9c0 7-4.5 12-10 12S14 23 14 16V7Z" fill="url(#cup-gold)" />
        <path d="M24 7h10v9c0 7-4.5 12-10 12V7Z" fill="url(#cup-shade)" />
        <path d="M14 10H8.5c0 6 2.5 9.5 7 10.5M34 10h5.5c0 6-2.5 9.5-7 10.5" fill="none" stroke="url(#cup-gold)" strokeWidth="2.6" strokeLinecap="round" />
        <path d="M21.5 27.5h5l1 6h-7l1-6Z" fill="url(#cup-gold)" />
        <rect x="15" y="33.5" width="18" height="4" rx="1.2" fill="url(#cup-gold)" />
        <rect x="12.5" y="37.5" width="23" height="4.5" rx="1.5" fill="#7a4b12" />
        <path d="M18 9.5v6.5c0 3 1.2 5.5 3 7" stroke="#fff" strokeOpacity="0.55" strokeWidth="1.6" fill="none" strokeLinecap="round" className="trophy-glint" />
      </svg>
      <span className="spark" style={{ top: "2%", insetInlineStart: "-12%" }} />
      <span className="spark" style={{ top: "30%", insetInlineEnd: "-18%", animationDelay: "0.9s" }} />
      <span className="spark" style={{ top: "-12%", insetInlineEnd: "10%", animationDelay: "1.7s" }} />
    </span>
  );
}
