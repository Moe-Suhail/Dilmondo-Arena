import Image from "next/image";

/**
 * The league's cover art at the top of the home page, framed like the leader card:
 * rounded corners, a frosted glass rim and a soft purple glow behind it.
 */
export function Cover() {
  return (
    <header aria-label="غلاف ديلموندو أرينا" className="relative">
      <div
        aria-hidden="true"
        className="absolute inset-x-6 inset-y-4 -z-10 bg-cover bg-center opacity-70 blur-3xl"
        style={{ backgroundImage: "url(/images/cover-2.jpg)" }}
      />
      <div className="hero glass relative overflow-hidden rounded-[28px] p-1.5 sm:p-2">
        <div className="relative overflow-hidden rounded-[22px]">
          <Image
            src="/images/cover-2.jpg"
            alt="غلاف ديلموندو أرينا: محمد جلال وجمال ومحمد طه ومحمد سيف قدام نجوم الدوري الإنجليزي وكأس الدوري"
            width={1344}
            height={756}
            priority
            sizes="(min-width: 1024px) 1000px, 100vw"
            className="block h-auto w-full"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 rounded-[22px] bg-gradient-to-b from-white/10 via-transparent to-transparent ring-1 ring-inset ring-white/15"
          />
        </div>
      </div>
    </header>
  );
}
