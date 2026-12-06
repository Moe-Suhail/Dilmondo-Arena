import type { GwState } from "@/lib/league";

const TEXT: Record<GwState, string> = {
  live: "جارية الآن",
  provisional: "انتهت، والنقاط غير نهائية",
  final: "انتهت",
  upcoming: "لم تبدأ",
};

export function GwBadge({ state }: { state: GwState }) {
  if (state === "live") {
    return (
      <span className="chip bg-live/15 text-[#ff8f99]">
        <span className="live-dot" aria-hidden="true" />
        {TEXT.live}
      </span>
    );
  }
  return <span className="chip bg-white/5 text-soft">{TEXT[state]}</span>;
}
