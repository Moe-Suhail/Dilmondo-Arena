import type { Metadata, Viewport } from "next";
import "@fontsource/ibm-plex-sans-arabic/400.css";
import "@fontsource/ibm-plex-sans-arabic/500.css";
import "@fontsource/ibm-plex-sans-arabic/600.css";
import "@fontsource/ibm-plex-sans-arabic/700.css";
import "@fontsource-variable/alexandria";
import "./globals.css";

import { Reveal } from "@/components/Reveal";
import { SiteNav } from "@/components/SiteNav";

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://dilmondo.moadil.com";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: { default: "ديلموندو", template: "%s · ديلموندو" },
  description: "دوري العائلة في الفانتازي: الترتيب والجولات والكباتن لحظة بلحظة، وأرشيف أبطال ديلموندو.",
  applicationName: "Dilmondo",
  icons: { icon: "/images/logo-192.png", apple: "/images/logo-192.png" },
  openGraph: {
    title: "ديلموندو",
    description: "دوري العائلة في الفانتازي: الترتيب والجولات والكباتن لحظة بلحظة.",
    images: [{ url: "/images/og-cover.jpg", width: 1200, height: 675, type: "image/jpeg", alt: "غلاف ديلموندو أرينا" }],
    locale: "ar",
    siteName: "Dilmondo",
    type: "website",
  },
  twitter: { card: "summary_large_image", images: ["/images/og-cover.jpg"] },
};

export const viewport: Viewport = {
  themeColor: "#0c0720",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ar" dir="rtl">
      <body>
        <div className="floodlights" aria-hidden="true" />
        <SiteNav />
        <Reveal />
        <main className="mx-auto w-full max-w-5xl px-4 pb-28 pt-4 sm:px-6 md:pb-16">{children}</main>
      </body>
    </html>
  );
}
