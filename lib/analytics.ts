export const ADSENSE_CLIENT = 'ca-pub-2980943706375055'
export const CONSENT_STORAGE_KEY = 'ttw-cookie-consent'

// The Google tag for this GA4 property is loaded by the site's GTM container.
const GA4_MEASUREMENT_ID = 'G-B0PLJPN4GJ'

export type WrapFileType = 'json' | 'zip'

declare global {
  interface Window {
    dataLayer?: unknown[]
    gtag?: (...args: unknown[]) => void
  }
}

function hasAnalyticsConsent(): boolean {
  try {
    return window.localStorage.getItem(CONSENT_STORAGE_KEY) === 'granted'
  } catch {
    return false
  }
}

function sendWrapEvent(event: 'wrap_analysis_started' | 'wrap_completed', fileType: WrapFileType) {
  window.gtag?.('event', event, {
    send_to: GA4_MEASUREMENT_ID,
    file_type: fileType,
  })
}

export function trackWrapStarted(fileType: WrapFileType) {
  if (hasAnalyticsConsent()) sendWrapEvent('wrap_analysis_started', fileType)
}

export function trackWrapCompleted(fileType: WrapFileType) {
  if (!hasAnalyticsConsent()) return

  sendWrapEvent('wrap_completed', fileType)
  window.dataLayer ??= []
  // Keep the existing GA4 key event, which the GTM tag sends once per page load.
  window.dataLayer.push({ event: 'wrapped_requested', fileType })
}
