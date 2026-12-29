export type AdsensePlacement = 'home' | 'app' | 'login'

let scriptLoadPromise: Promise<void> | null = null

declare global {
  interface Window {
    adsbygoogle?: Record<string, unknown>[]
  }
}

function trimEnv(value: unknown): string {
  return typeof value === 'string' ? value.trim() : ''
}

/** Public AdSense publisher id. Also present in index.html and ads.txt. */
export const ADSENSE_CLIENT_ID = 'ca-pub-1958623896117910'

/** Public display ad unit id for the reserved banners. */
export const ADSENSE_SLOT_ID = '5332451092'

/** ca-pub-XXXXXXXXXXXXXXXX — from AdSense → Account → Settings */
export function getAdsenseClientId(): string | null {
  const id = trimEnv(import.meta.env.VITE_GOOGLE_ADSENSE_CLIENT_ID)
  if (id) return id.startsWith('ca-pub-') ? id : null
  return ADSENSE_CLIENT_ID
}

/** Numeric ad unit id from AdSense → Ads → By ad unit */
export function getAdsenseSlotId(placement: AdsensePlacement): string | null {
  const byPlacement = trimEnv(
    placement === 'home'
      ? import.meta.env.VITE_GOOGLE_ADSENSE_SLOT_HOME
      : placement === 'login'
        ? import.meta.env.VITE_GOOGLE_ADSENSE_SLOT_LOGIN
        : import.meta.env.VITE_GOOGLE_ADSENSE_SLOT_APP
  )
  if (byPlacement) return byPlacement

  const fallback = trimEnv(import.meta.env.VITE_GOOGLE_ADSENSE_SLOT)
  return fallback || ADSENSE_SLOT_ID
}

export function isAdsenseEnabled(placement: AdsensePlacement): boolean {
  return Boolean(getAdsenseClientId() && getAdsenseSlotId(placement))
}

/** Phone browsers (Android and iOS) are below the `lg` breakpoint. */
export function adViewportQuery(viewport: 'phone' | 'desktop'): string {
  return viewport === 'phone' ? '(max-width: 1023px)' : '(min-width: 1024px)'
}

export function loadAdsenseScript(): Promise<void> {
  const clientId = getAdsenseClientId()
  if (!clientId) return Promise.resolve()

  if (scriptLoadPromise) return scriptLoadPromise

  scriptLoadPromise = new Promise((resolve, reject) => {
    if (
      document.querySelector('script[data-money-plan-adsense]') ||
      document.querySelector('script[src*="adsbygoogle.js"]')
    ) {
      resolve()
      return
    }

    const script = document.createElement('script')
    script.async = true
    script.src = `https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${encodeURIComponent(clientId)}`
    script.crossOrigin = 'anonymous'
    script.dataset.moneyPlanAdsense = 'true'
    script.onload = () => resolve()
    script.onerror = () => reject(new Error('Failed to load Google AdSense script'))
    document.head.appendChild(script)
  })

  return scriptLoadPromise
}

export function pushAdsenseSlot(): void {
  const pending = document.querySelector('ins.adsbygoogle:not([data-adsbygoogle-status])')
  if (!pending) return
  try {
    window.adsbygoogle = window.adsbygoogle || []
    window.adsbygoogle.push({})
  } catch {
    // Ad blockers or policy blocks — ignore
  }
}