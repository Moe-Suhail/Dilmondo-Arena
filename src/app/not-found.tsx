import Link from "next/link";

export default function NotFound() {
  return (
    <div className="card mx-auto mt-10 max-w-md p-8 text-center">
      <p className="font-display text-5xl font-bold text-gold" aria-hidden="true">٤٠٤</p>
      <h1 className="mt-3 font-semibold">الصفحة غير موجودة.</h1>
      <p className="mt-1 text-sm text-mute">ربما تغيّر الرابط، أو أن الجولة لم تُلعب بعد.</p>
      <Link href="/" className="mt-5 inline-block text-sm font-medium text-gold">
        العودة للرئيسية
      </Link>
    </div>
  );
}
