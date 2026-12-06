import type { Metadata } from 'next'
import ConsentManager from '@/app/components/ConsentManager'
import Footer from '@/app/components/Footer'
import Header from '@/app/components/Header'
import TrendsInstall from '@/app/components/TrendsInstall'
import { getDictionary } from '@/lib/i18n/get-dictionary'
import { feeds, isMarket, isPeriod } from '@/lib/trends/markets'
import TrendsDashboard from './TrendsDashboard'
import TrendsAd from './TrendsAd'
import styles from './trends.module.css'

const title = 'TikTok Trends | Explore Live Trends by Country'
const description =
  'See what is trending on TikTok. Explore popular hashtags by country, discover music charts and search topics, and find ideas for your next video.'

export const metadata: Metadata = {
  title,
  description,
  applicationName: 'TTWrapper Trends',
  appleWebApp: { capable: true, title: 'TT Trends', statusBarStyle: 'black-translucent' },
  alternates: { canonical: '/trends' },
  openGraph: { title, description, url: '/trends', type: 'website', siteName: 'TTWrapper' },
  manifest: '/trends.webmanifest',
}

export default async function TrendsPage({ searchParams }: {
  searchParams: { country?: string; period?: string; feed?: string }
}) {
  const dict = await getDictionary('en')
  const market = searchParams.country && isMarket(searchParams.country) ? searchParams.country : 'US'
  const period = searchParams.period && isPeriod(searchParams.period) ? searchParams.period : '7DAY'
  const feed = feeds.find((item) => item === searchParams.feed) ?? 'hashtags'
  // Configure this slot after adding the Trends page to AdSense Auto ads exclusions.
  const adSlot = process.env.TTWRAPPER_TRENDS_AD_SLOT

  return (
    <>
      <ConsentManager locale="en" dict={dict.consent} enableAds={false} />
      <Header locale="en" nav={dict.nav} />
      <main className={styles.page} id="trends">
        <header className={styles.hero}>
          <div className={styles.heroTitle}>
            <h1>TikTok Trends</h1>
            <p>See what’s trending and find a good topic for your next video.</p>
          </div>
          <TrendsInstall />
        </header>
        <TrendsDashboard initialMarket={market} initialFeed={feed} initialPeriod={period} />
        {adSlot && /^\d+$/.test(adSlot) && <TrendsAd slot={adSlot} />}
      </main>
      <Footer locale="en" dict={dict} />
    </>
  )
}
