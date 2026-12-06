"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Trophy } from "@/components/Trophy";
import { CalendarDays, Crown, Home, ListOrdered, Zap } from "lucide-react";

const LINKS = [
  { href: "/", label: "الرئيسية", icon: Home },
  { href: "/gameweek", label: "الجولة", icon: Zap },
  { href: "/table", label: "الترتيب", icon: ListOrdered },
  { href: "/fixtures", label: "المباريات", icon: CalendarDays },
  { href: "/honours", label: "الأبطال", icon: Crown },
];

function isActive(pathname: string, href: string) {
  if (href === "/") return pathname === "/";
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function SiteNav() {
  const pathname = usePathname();
  return (
    <>
      <header className="sticky top-0 z-40 border-b border-line bg-night/70 backdrop-blur-xl">
        <div className="mx-auto flex h-14 max-w-5xl items-center justify-between gap-4 px-4 sm:px-6">
          <Link href="/" className="flex items-center gap-2.5" aria-label="ديلموندو، الصفحة الرئيسية">
            <Image src="/images/logo-192.png" alt="" width={34} height={34} className="rounded-lg" priority />
            <span className="font-display text-lg font-bold tracking-tight">ديلموندو</span>
            <Trophy size={26} />
          </Link>
          <nav aria-label="الأقسام" className="hidden md:block">
            <ul className="flex items-center gap-1">
              {LINKS.map((l) => {
                const active = isActive(pathname, l.href);
                return (
                  <li key={l.href}>
                    <Link
                      href={l.href}
                      aria-current={active ? "page" : undefined}
                      className={`rounded-full px-3.5 py-1.5 text-sm font-medium transition-colors ${
                        active ? "bg-lime text-night" : "text-soft hover:text-ink"
                      }`}
                    >
                      {l.label}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>
        </div>
      </header>

      <nav
        aria-label="الأقسام"
        className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-deep/95 backdrop-blur-xl md:hidden"
        style={{ paddingBottom: "env(safe-area-inset-bottom)" }}
      >
        <ul className="mx-auto grid max-w-md grid-cols-5">
          {LINKS.map((l) => {
            const active = isActive(pathname, l.href);
            const Icon = l.icon;
            return (
              <li key={l.href}>
                <Link
                  href={l.href}
                  aria-current={active ? "page" : undefined}
                  className={`flex h-16 flex-col items-center justify-center gap-1 text-[11px] font-medium ${
                    active ? "text-lime" : "text-mute"
                  }`}
                >
                  <Icon className="h-5 w-5" strokeWidth={active ? 2.4 : 1.8} aria-hidden="true" />
                  {l.label}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
    </>
  );
}
