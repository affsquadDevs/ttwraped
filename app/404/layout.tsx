import type { ReactNode } from 'react'
import type { Metadata } from 'next'
import { headers } from 'next/headers'
import ConsentManager from '@/app/components/ConsentManager'
import Footer from '@/app/components/Footer'
import Header from '@/app/components/Header'
import SiteDocument, { metadata as siteMetadata } from '@/app/components/SiteDocument'
import { defaultLocale, toLocale } from '@/lib/i18n/config'
import { getDictionary } from '@/lib/i18n/get-dictionary'
import LocalizedNotFound from './LocalizedNotFound'

export { viewport } from '@/app/components/SiteDocument'

export const metadata: Metadata = {
  ...siteMetadata,
  title: 'Page Not Found (404) - TikTok Wrapped',
  description:
    'The page you are looking for could not be found. Explore TikTok Wrapped — analyze your TikTok data export, see an example, or read our guides.',
  robots: { index: false, follow: true },
}

export default async function MissingLayout({ children }: { children: ReactNode }) {
  const requestHeaders = headers()
  const locale = toLocale(requestHeaders.get('x-locale') ?? defaultLocale)
  const pathname = requestHeaders.get('x-pathname') ?? ''

  // Missing article URLs used the localized blog error and site navigation.
  if (/^\/blog\/[^/]+$/.test(pathname)) {
    const dict = await getDictionary(locale)
    return (
      <SiteDocument lang={locale}>
        <ConsentManager locale={locale} dict={dict.consent} />
        <Header locale={locale} nav={dict.nav} />
        <LocalizedNotFound locale={locale} copy={dict.notFound} />
        <Footer locale={locale} dict={dict} />
      </SiteDocument>
    )
  }

  return <SiteDocument lang={locale}>{children}</SiteDocument>
}
