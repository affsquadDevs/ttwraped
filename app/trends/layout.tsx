import type { ReactNode } from 'react'
import SiteDocument from '@/app/components/SiteDocument'
import { defaultLocale } from '@/lib/i18n/config'

export { metadata, viewport } from '@/app/components/SiteDocument'

export default function TrendsLayout({ children }: { children: ReactNode }) {
  return <SiteDocument lang={defaultLocale}>{children}</SiteDocument>
}
