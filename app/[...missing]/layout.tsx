import type { ReactNode } from 'react'
import type { Metadata } from 'next'
import { headers } from 'next/headers'
import SiteDocument, { metadata as siteMetadata } from '@/app/components/SiteDocument'
import { defaultLocale, toLocale } from '@/lib/i18n/config'

export { viewport } from '@/app/components/SiteDocument'

export const metadata: Metadata = {
  ...siteMetadata,
  title: 'Page Not Found (404) - TikTok Wrapped',
  description:
    'The page you are looking for could not be found. Explore TikTok Wrapped — analyze your TikTok data export, see an example, or read our guides.',
  robots: { index: false, follow: true },
}

export default function MissingLayout({ children }: { children: ReactNode }) {
  const locale = toLocale(headers().get('x-locale') ?? defaultLocale)
  return <SiteDocument lang={locale}>{children}</SiteDocument>
}
