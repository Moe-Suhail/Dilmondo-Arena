"use client";

export default function ErrorPage({ unstable_retry }: { unstable_retry: () => void }) {
  return (
    <div className="card mx-auto mt-10 max-w-md p-8 text-center">
      <p className="font-display text-xl font-bold">موقع الفانتازي لا يرد الآن</p>
      <p className="mt-2 text-sm leading-6 text-mute">
        يحدث هذا عادةً أثناء تحديث الفانتازي بين الجولات أو قبل الديدلاين بقليل. جرّب بعد دقائق.
      </p>
      <button
        type="button"
        onClick={() => unstable_retry()}
        className="mt-5 inline-flex h-10 items-center rounded-full bg-gold px-5 text-sm font-semibold text-night"
      >
        حاول مرة أخرى
      </button>
    </div>
  );
}
