'use client'

import { useEffect, useRef, useState } from 'react'
import Script from 'next/script'
import { ADSENSE_CLIENT, CONSENT_STORAGE_KEY } from '@/lib/analytics'
import styles from './trends.module.css'

export default function TrendsAd({ slot }: { slot: string }) {
  const [allowed, setAllowed] = useState(false)
  const unit = useRef<HTMLModElement>(null)
  const requested = useRef<HTMLModElement | null>(null)

  useEffect(() => {
    function update() {
      try {
        setAllowed(
          window.location.origin === process.env.TTWRAPPER_ADSENSE_ORIGIN &&
          localStorage.getItem(CONSENT_STORAGE_KEY) === 'granted',
        )
      } catch {
        setAllowed(false)
      }
    }

    update()
    window.addEventListener('ttwrapper-consent-change', update)
    window.addEventListener('storage', update)
    return () => {
      window.removeEventListener('ttwrapper-consent-change', update)
      window.removeEventListener('storage', update)
    }
  }, [])

  useEffect(() => {
    if (!allowed || !unit.current || unit.current === requested.current) return
    requested.current = unit.current
    const adWindow = window as Window & { adsbygoogle?: Record<string, never>[] }
    const queue = adWindow.adsbygoogle ??= []
    queue.push({})
  }, [allowed])

  if (!allowed) return null

  return (
    <aside className={styles.adPlacement} aria-label="Advertisement">
      <Script
        id="adsbygoogle-init"
        strategy="afterInteractive"
        crossOrigin="anonymous"
        src={`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${ADSENSE_CLIENT}`}
      />
      <ins ref={unit} className="adsbygoogle" style={{ display: 'block' }}
        data-ad-client={ADSENSE_CLIENT} data-ad-slot={slot}
        data-ad-format="auto" data-full-width-responsive="true" />
    </aside>
  )
}
