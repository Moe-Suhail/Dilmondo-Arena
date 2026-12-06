import { num } from "@/lib/format";

export function Movement({ value }: { value: number }) {
  if (!value) {
    return (
      <span className="inline-block w-6 text-center text-xs text-mute" aria-label="بدون تغيير">
        ·
      </span>
    );
  }
  const up = value > 0;
  return (
    <span
      className={`inline-flex w-6 flex-col items-center text-[10px] font-semibold leading-none ${up ? "text-up" : "text-down"}`}
      aria-label={up ? `صعد ${num(value)}` : `نزل ${num(-value)}`}
    >
      <svg width="10" height="7" viewBox="0 0 10 7" aria-hidden="true" className={up ? "" : "rotate-180"}>
        <path d="M5 0 10 7H0z" fill="currentColor" />
      </svg>
      <span className="mt-0.5 tnum">{num(Math.abs(value))}</span>
    </span>
  );
}
