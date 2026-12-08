export const ADSENSE_CLIENT = 'ca-pub-2980943706375055'
export const CONSENT_STORAGE_KEY = 'ttw-cookie-consent'

// The Google tag for this GA4 property is loaded by the site's GTM container.
const GA4_MEASUREMENT_ID = 'G-B0PLJPN4GJ'

export type WrapFileType = 'json' | 'zip'
type WrapSharingEvent = 'wrap_share_clicked' | 'wrap_share_handoff' | 'wrap_save_clicked'
type WrapShareDestination = 'instagram' | 'facebook' | 'tiktok'
type WrapEvent = 'wrap_analysis_started' | 'wrap_completed' | WrapSharingEvent | 'wrap_platform_clicked'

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

function sendWrapEvent(event: WrapEvent, params?: { file_type?: WrapFileType; share_destination?: WrapShareDestination }) {
  if (typeof window.gtag !== 'function') return false

  try {
    window.gtag('event', event, {
      send_to: GA4_MEASUREMENT_ID,
      ...params,
    })
    return true
  } catch {
    return false
  }
}

export function trackWrapStarted(fileType: WrapFileType) {
  if (hasAnalyticsConsent()) sendWrapEvent('wrap_analysis_started', { file_type: fileType })
}

export function trackWrapCompleted(fileType: WrapFileType) {
  if (!hasAnalyticsConsent()) return

  sendWrapEvent('wrap_completed', { file_type: fileType })
  window.dataLayer ??= []
  // Keep the existing GA4 key event, which the GTM tag sends once per page load.
  window.dataLayer.push({ event: 'wrapped_requested', fileType })
}

export function trackWrapSharing(event: WrapSharingEvent) {
  return hasAnalyticsConsent() && sendWrapEvent(event)
}

export function trackWrapPlatformClick(destination: WrapShareDestination) {
  if (hasAnalyticsConsent()) sendWrapEvent('wrap_platform_clicked', { share_destination: destination })
}
