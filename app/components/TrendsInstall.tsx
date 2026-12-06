'use client'

import { useEffect, useState } from 'react'
import styles from './TrendsInstall.module.css'

type InstallPrompt = Event & {
  prompt: () => Promise<{ outcome: 'accepted' | 'dismissed' }>
}

export default function TrendsInstall() {
  const [installPrompt, setInstallPrompt] = useState<InstallPrompt | null>(null)
  const [installed, setInstalled] = useState(false)

  useEffect(() => {
    const standalone = window.matchMedia('(display-mode: standalone)')
    const updateDisplayMode = () => {
      setInstalled(standalone.matches || (navigator as Navigator & { standalone?: boolean }).standalone === true)
    }
    const onPrompt = (event: Event) => {
      event.preventDefault()
      setInstallPrompt(event as InstallPrompt)
    }
    const onInstalled = () => {
      setInstalled(true)
      setInstallPrompt(null)
    }

    updateDisplayMode()
    standalone.addEventListener('change', updateDisplayMode)
    window.addEventListener('beforeinstallprompt', onPrompt)
    window.addEventListener('appinstalled', onInstalled)

    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.register('/trends-sw.js', { scope: '/trends' }).catch(() => {
        // The website and its browser installation instructions work without the offline page.
      })
    }

    return () => {
      standalone.removeEventListener('change', updateDisplayMode)
      window.removeEventListener('beforeinstallprompt', onPrompt)
      window.removeEventListener('appinstalled', onInstalled)
    }
  }, [])

  async function install() {
    if (!installPrompt) return

    setInstallPrompt(null)
    try {
      const { outcome } = await installPrompt.prompt()
      if (outcome === 'accepted') setInstalled(true)
    } catch {
      // The guide remains available if the native prompt cannot open.
    }
  }

  if (installed) return null

  return (
    <div className={styles.install}>
      {installPrompt && (
        <button type="button" className={styles.button} onClick={install}>
          Install TT Trends
        </button>
      )}
      <details className={styles.guide}>
        <summary>{installPrompt ? 'Installation instructions' : 'Add to Home Screen'}</summary>
        <ul>
          <li><strong>iPhone or iPad</strong><br />In Safari, open Share, choose Add to Home Screen, turn on Open as Web App if shown, then tap Add.</li>
          <li><strong>Android</strong><br />In Chrome, open the three-dot menu, choose Add to Home screen, then tap Install.</li>
        </ul>
      </details>
    </div>
  )
}
