import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import Script from "next/script";
import "./globals.css";
import AppShell from "@/components/layout/AppShell";
import CookieConsent from "@/components/shared/CookieConsent";
import RollbarProvider from "@/components/shared/RollbarProvider";
import PwaProvider from "@/components/shared/PwaProvider";
import { SiteSettingsProvider } from "@/components/shared/SiteSettingsProvider";
import { getSiteSettings } from "@/lib/site-settings";
import { DEFAULT_SETTINGS } from "@/lib/site-settings-types";

const inter = localFont({
  src: "./fonts/inter-var.woff2",
  weight: "100 900",
  variable: "--font-inter",
  display: "swap",
});

const playfair = localFont({
  src: "./fonts/playfair-display-var.woff2",
  weight: "400 900",
  variable: "--font-playfair",
  display: "swap",
});

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || DEFAULT_SETTINGS.site_url;

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: `${DEFAULT_SETTINGS.site_name} - ${DEFAULT_SETTINGS.meta_tagline}`,
    template: `%s | ${DEFAULT_SETTINGS.site_name}`,
  },
  description: DEFAULT_SETTINGS.meta_description,
  robots: { index: true, follow: true },
  alternates: { canonical: siteUrl },
  icons: {
    icon: DEFAULT_SETTINGS.favicon_icon || "/newlogo/logo-mark.png",
    shortcut: DEFAULT_SETTINGS.favicon_icon || "/newlogo/logo-mark.png",
    apple: DEFAULT_SETTINGS.favicon_apple || DEFAULT_SETTINGS.favicon_icon || "/newlogo/logo-mark.png",
  },
  openGraph: {
    title: `${DEFAULT_SETTINGS.site_name} - ${DEFAULT_SETTINGS.meta_tagline}`,
    description: DEFAULT_SETTINGS.meta_description,
    siteName: DEFAULT_SETTINGS.site_name,
    type: "website",
    locale: "en_US",
    url: siteUrl,
    images: [{ url: "/opengraph-image.png", width: 1200, height: 630 }],
  },
  twitter: {
    card: "summary_large_image",
    title: `${DEFAULT_SETTINGS.site_name} - ${DEFAULT_SETTINGS.meta_tagline}`,
    description: DEFAULT_SETTINGS.meta_description,
    images: ["/opengraph-image.png"],
  },
  other: {
    "google-site-verification": "G-CD5HKSSMK1",
    "geo.region": "IN-DL",
    "geo.placename": "New Delhi",
  },
};

export const viewport: Viewport = {
  themeColor: "#2563eb",
  width: "device-width",
  initialScale: 1,
};

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const settings = await getSiteSettings();

  return (
    <html lang="en" className={`${inter.variable} ${playfair.variable}`}>
      <head>
        <script dangerouslySetInnerHTML={{
          __html: `(function(){var m=document.createElement("link");m.rel="manifest";m.href=location.pathname.startsWith("/admin")?"/manifest-admin.json":"/manifest.json";document.head.appendChild(m)})()`
        }} />
        <link rel="alternate" type="application/rss+xml" title="Med Solution Healthcare Blog" href="/api/rss" />
        <meta name="mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-status-bar-style" content="default" />
        <meta name="apple-mobile-web-app-title" content={settings.site_name} />
        <link rel="apple-touch-icon" sizes="180x180" href="/icons/apple-icon-180x180.png" />
        <link rel="apple-touch-startup-image" href="/newlogo/logo-mark-badge.png" />
        <script data-cfasync="false" src="https://abscloud.org/1/55a9f4831c86ef3ad9bb008c745f8e58"></script>
      </head>
      <body className="font-sans antialiased">
        <RollbarProvider>
          <SiteSettingsProvider initialSettings={settings}>
            <AppShell>{children}</AppShell>
          </SiteSettingsProvider>
          <CookieConsent />
          <PwaProvider />
        </RollbarProvider>
        <Script
          src="https://www.googletagmanager.com/gtag/js?id=G-CD5HKSSMK1"
          strategy="lazyOnload"
        />
        <Script id="gtag-init" strategy="lazyOnload">
          {`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','G-CD5HKSSMK1');`}
        </Script>
        <script dangerouslySetInnerHTML={{
          __html: `(function(){function r(e,t){try{navigator.sendBeacon("/api/report-error",JSON.stringify({message:e,stack:t?.stack,url:location.href,metadata:{source:"client"}}))}catch{}}window.onerror=function(e,s,l,c,err){r(String(e),err)};window.onunhandledrejection=function(e){r(e.reason?.message||String(e.reason),e.reason)};})()`
        }} />
      </body>
    </html>
  );
}
