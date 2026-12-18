import Image from "next/image";

/**
 * The league's cover art as a full-width header: members up front, Premier League
 * stars behind. On wide screens the same art fills the sides, blurred.
 */
export function Cover() {
  return (
    <header
      aria-label="غلاف ديلموندو أرينا"
      className="relative -mt-4 mx-[calc(50%-50vw)] w-screen overflow-hidden"
    >
      <div
        aria-hidden="true"
        className="absolute inset-0 scale-110 bg-cover bg-center opacity-60 blur-2xl"
        style={{ backgroundImage: "url(/images/cover.jpg)" }}
      />
      <div className="relative mx-auto max-w-[1344px]">
        <Image
          src="/images/cover.jpg"
          alt="غلاف ديلموندو أرينا: محمد جلال وجمال ومحمد طه ومحمد سيف قدام نجوم الدوري الإنجليزي وكأس الدوري"
          width={1344}
          height={756}
          priority
          sizes="(min-width: 1344px) 1344px, 100vw"
          className="block h-auto w-full"
        />
        <div aria-hidden="true" className="pointer-events-none absolute inset-y-0 left-0 hidden w-24 bg-gradient-to-r from-night/70 to-transparent xl:block" />
        <div aria-hidden="true" className="pointer-events-none absolute inset-y-0 right-0 hidden w-24 bg-gradient-to-l from-night/70 to-transparent xl:block" />
      </div>
      <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-[#e9c46a] to-transparent" />
    </header>
  );
}
