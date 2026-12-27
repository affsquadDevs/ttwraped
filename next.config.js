const { PHASE_PRODUCTION_BUILD } = require('next/constants')

/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  experimental: {
    serverComponentsExternalPackages: ['@vercel/blob'],
  },
  async rewrites() {
    // Keep the site-wide 404 document when Next.js 14 uses multiple root layouts.
    return { fallback: [{ source: '/:path*', destination: '/404' }] }
  },
  async headers() {
    return [
      {
        source: '/ads.txt',
        headers: [
          {
            key: 'Content-Type',
            value: 'text/plain; charset=utf-8',
          },
          {
            key: 'Cache-Control',
            value: 'public, max-age=86400, must-revalidate',
          },
        ],
      },
      {
        source: '/:path*',
        headers: [
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
          { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
        ],
      },
    ]
  },
}

module.exports = (phase) => ({
  ...nextConfig,
  env: {
    // Inline the deployment decision without making rendering depend on the request host.
    TTWRAPPER_ADSENSE_ORIGIN:
      phase === PHASE_PRODUCTION_BUILD &&
      process.env.VERCEL === '1' &&
      process.env.VERCEL_ENV === 'production' &&
      process.env.VERCEL_TARGET_ENV === 'production'
        ? 'https://ttwrapper.com'
        : '',
  },
})
