import React from 'react'
import { notFound } from 'next/navigation'
import Header from '@/app/components/Header'
import Footer from '@/app/components/Footer'
import ConsentManager from '@/app/components/ConsentManager'
import SiteDocument from '@/app/components/SiteDocument'
import { locales, isLocale } from '@/lib/i18n/config'
import { getDictionary } from '@/lib/i18n/get-dictionary'

export { metadata, viewport } from '@/app/components/SiteDocument'

// Supported locales and published article URLs are known at build time.
export const dynamicParams = false

export function generateStaticParams() {
  return locales.map((lang) => ({ lang }))
}

export default async function LangLayout({
  children,
  params,
}: {
  children: React.ReactNode
  params: { lang: string }
}) {
  if (!isLocale(params.lang)) notFound()
  const locale = params.lang
  const dict = await getDictionary(locale)

  return (
    <SiteDocument lang={locale}>
      <ConsentManager locale={locale} dict={dict.consent} />
      <Header locale={locale} nav={dict.nav} />
      {children}
      <Footer locale={locale} dict={dict} />
    </SiteDocument>
  )
}
