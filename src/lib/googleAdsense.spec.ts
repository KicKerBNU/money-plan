import { readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { describe, expect, it, vi, beforeEach } from 'vitest'
import {
  ADSENSE_CLIENT_ID,
  ADSENSE_SLOT_ID,
  adViewportQuery,
  getAdsenseClientId,
  getAdsenseSlotId,
  isAdsenseEnabled,
} from '@/lib/googleAdsense'

const root = join(dirname(fileURLToPath(import.meta.url)), '../..')

describe('googleAdsense', () => {
  beforeEach(() => {
    vi.stubEnv('VITE_GOOGLE_ADSENSE_CLIENT_ID', '')
    vi.stubEnv('VITE_GOOGLE_ADSENSE_SLOT', '')
    vi.stubEnv('VITE_GOOGLE_ADSENSE_SLOT_HOME', '')
    vi.stubEnv('VITE_GOOGLE_ADSENSE_SLOT_APP', '')
    vi.stubEnv('VITE_GOOGLE_ADSENSE_SLOT_LOGIN', '')
  })

  it('uses the site publisher id when the env override is empty', () => {
    expect(getAdsenseClientId()).toBe(ADSENSE_CLIENT_ID)
    vi.stubEnv('VITE_GOOGLE_ADSENSE_CLIENT_ID', 'not-a-pub-id')
    expect(getAdsenseClientId()).toBeNull()
  })

  it('uses the site banner slot when the env override is empty', () => {
    expect(getAdsenseSlotId('home')).toBe(ADSENSE_SLOT_ID)
    expect(getAdsenseSlotId('login')).toBe(ADSENSE_SLOT_ID)
    expect(getAdsenseSlotId('app')).toBe(ADSENSE_SLOT_ID)
    expect(isAdsenseEnabled('home')).toBe(true)
  })

  it('keeps the phone banner off the login screen', () => {
    const app = readFileSync(join(root, 'src/App.vue'), 'utf8')
    expect(app).toContain("route.path.startsWith('/login')")
    expect(app).toContain('return null')
  })

  it('publishes the verification script and ads.txt for this publisher', () => {
    const html = readFileSync(join(root, 'index.html'), 'utf8')
    const adsTxt = readFileSync(join(root, 'public/ads.txt'), 'utf8')
    const appAdsTxt = readFileSync(join(root, 'public/app-ads.txt'), 'utf8')
    expect(html).toContain(`adsbygoogle.js?client=${ADSENSE_CLIENT_ID}`)
    expect(adsTxt.trim()).toBe('google.com, pub-1958623896117910, DIRECT, f08c47fec0942fa0')
    expect(appAdsTxt.trim()).toBe('google.com, pub-1958623896117910, DIRECT, f08c47fec0942fa0')
  })

  it('lets a placement env override the site banner slot', () => {
    vi.stubEnv('VITE_GOOGLE_ADSENSE_CLIENT_ID', 'ca-pub-1234567890123456')
    vi.stubEnv('VITE_GOOGLE_ADSENSE_SLOT_APP', '9876543210')
    expect(getAdsenseSlotId('app')).toBe('9876543210')
    expect(getAdsenseSlotId('home')).toBe(ADSENSE_SLOT_ID)
    expect(isAdsenseEnabled('app')).toBe(true)
  })

  it('splits phone and desktop ad slots at the lg breakpoint', () => {
    expect(adViewportQuery('phone')).toBe('(max-width: 1023px)')
    expect(adViewportQuery('desktop')).toBe('(min-width: 1024px)')
  })

  it('falls back to shared slot env', () => {
    vi.stubEnv('VITE_GOOGLE_ADSENSE_CLIENT_ID', 'ca-pub-1234567890123456')
    vi.stubEnv('VITE_GOOGLE_ADSENSE_SLOT', '1111111111')
    expect(getAdsenseSlotId('login')).toBe('1111111111')
  })
})