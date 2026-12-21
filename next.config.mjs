import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const adDomains = [
  'https://abscloud.org',
  'https://*.abscloud.org',
  'https://bauval.org',
  'https://*.bauval.org',
  'https://cdn.cloudpiko.com',
  'https://*.cloudpiko.com',
  'https://araplhn.org',
  'https://*.araplhn.org',
  'https://portalfluently.com',
  'https://*.portalfluently.com',
  'https://mamshirt.com',
  'https://*.mamshirt.com',
  'https://static.nresystems.com',
  'https://*.nresystems.com',
].join(' ');

const cspDirectives = [
  `default-src 'self'`,
  `script-src 'self' 'unsafe-eval' 'unsafe-inline' https://rollbar.com https://vercel.live https://va.vercel-scripts.com https://www.googletagmanager.com ${adDomains}`,
  `style-src 'self' 'unsafe-inline' https://fonts.googleapis.com`,
  `img-src 'self' data: blob: https:`,
  `font-src 'self' https://fonts.gstatic.com data:`,
  `connect-src 'self' https://vercel.live https://va.vercel-scripts.com https://cjqfgshjpqpfcjdvfpgc.supabase.co https://api.rollbar.com https://*.resend.com https://o160049.ingest.sentry.io https://www.google-analytics.com https://analytics.google.com ${process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://cjqfgshjpqpfcjdvfpgc.supabase.co'} ${adDomains}`,
  `frame-src 'self' https://www.google.com https://vercel.live ${adDomains}`,
  `frame-ancestors 'self'`,
  `media-src 'self' https: data: blob:`,
  `base-uri 'self'`,
  `form-action 'self'`,
  `worker-src 'self' blob:`,
];

/** @type {import('next').NextConfig} */
const nextConfig = {
  poweredByHeader: false,
  turbopack: {
    root: __dirname,
  },
  images: {
    formats: ['image/avif', 'image/webp'],
    minimumCacheTTL: 2592000,
    dangerouslyAllowSVG: true,
    contentSecurityPolicy: "default-src 'self'; script-src 'none'; sandbox;",
    remotePatterns: [
      { protocol: 'https', hostname: '**' },
    ],
  },
  async headers() {
    return [
      {
        source: '/(.*)',
        headers: [
          { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          { key: 'Content-Security-Policy', value: cspDirectives.join('; ') },
        ],
      },
      {
        source: '/sw.js',
        headers: [
          { key: 'Content-Type', value: 'application/javascript' },
          { key: 'Cache-Control', value: 'public, max-age=0, must-revalidate' },
          { key: 'Service-Worker-Allowed', value: '/' },
        ],
      },
      {
        source: '/manifest.json',
        headers: [
          { key: 'Content-Type', value: 'application/manifest+json' },
          { key: 'Cache-Control', value: 'public, max-age=3600' },
        ],
      },
      {
        source: '/sw-admin.js',
        headers: [
          { key: 'Content-Type', value: 'application/javascript' },
          { key: 'Cache-Control', value: 'public, max-age=0, must-revalidate' },
          { key: 'Service-Worker-Allowed', value: '/admin' },
        ],
      },
      {
        source: '/manifest-admin.json',
        headers: [
          { key: 'Content-Type', value: 'application/manifest+json' },
          { key: 'Cache-Control', value: 'public, max-age=3600' },
        ],
      },
      {
        source: '/images/:path*',
        headers: [
          { key: 'Cache-Control', value: 'public, max-age=2592000, stale-while-revalidate=86400' },
        ],
      },
      {
        source: '/icons/:path*',
        headers: [
          { key: 'Cache-Control', value: 'public, max-age=2592000, stale-while-revalidate=86400' },
        ],
      },
      {
        source: '/newlogo/:path*',
        headers: [
          { key: 'Cache-Control', value: 'public, max-age=2592000, stale-while-revalidate=86400' },
        ],
      },
    ];
  },
};

export default nextConfig;
