import Link from "next/link";
import { ChevronLeft } from "lucide-react";

export function SectionTitle({
  title,
  href,
  linkText = "الكل",
  sub,
}: {
  title: string;
  href?: string;
  linkText?: string;
  sub?: React.ReactNode;
}) {
  return (
    <div className="mb-3 flex items-end justify-between gap-3">
      <div>
        <h2 className="font-display text-lg font-semibold">{title}</h2>
        {sub ? <p className="text-sm text-mute">{sub}</p> : null}
      </div>
      {href ? (
        <Link href={href} className="inline-flex items-center gap-0.5 text-sm font-medium text-gold">
          {linkText}
          <ChevronLeft className="h-4 w-4" aria-hidden="true" />
        </Link>
      ) : null}
    </div>
  );
}

export function PageTitle({ title, sub }: { title: string; sub?: React.ReactNode }) {
  return (
    <div className="mb-5 mt-2">
      <h1 className="font-display text-2xl font-bold sm:text-3xl">{title}</h1>
      {sub ? <div className="mt-1 text-sm text-mute">{sub}</div> : null}
    </div>
  );
}

export function Stat({ label, value, note }: { label: string; value: React.ReactNode; note?: React.ReactNode }) {
  return (
    <div className="min-w-0 rounded-2xl bg-night/50 px-3 py-2.5">
      <div className="text-xs leading-5 text-mute">{label}</div>
      <div className="font-display text-xl font-semibold tnum">{value}</div>
      {note ? <div className="text-xs leading-5 text-soft">{note}</div> : null}
    </div>
  );
}
