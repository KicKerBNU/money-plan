import { initializeApp } from 'firebase/app'
import { getAnalytics, isSupported, logEvent, type Analytics } from 'firebase/analytics'
import { connectAuthEmulator, getAuth } from 'firebase/auth'

const firebaseConfig = {
  apiKey: 'AIzaSyC8SlRdxkXVwWkwgiNOyrAcBygTlJWxGAw',
  authDomain: 'money-plan-23efb.firebaseapp.com',
  projectId: 'money-plan-23efb',
  storageBucket: 'money-plan-23efb.firebasestorage.app',
  messagingSenderId: '21904977338',
  appId: '1:21904977338:web:8e01a9c17cf09c45cc4183',
  measurementId: 'G-MPZBKWRNJZ',
}

export const firebaseApp = initializeApp(firebaseConfig)

/** Standard web auth — required for Google popup/redirect (custom initializeAuth breaks OAuth). */
export const firebaseAuth = getAuth(firebaseApp)

let analyticsInstance: Analytics | null = null

if (import.meta.env.VITE_USE_FIREBASE_AUTH_EMULATOR === 'true') {
  connectAuthEmulator(firebaseAuth, `http://${window.location.hostname}:9099`, {
    disableWarnings: true,
  })
}

export async function initializeFirebaseAnalytics() {
  if (typeof window === 'undefined') return

  if (await isSupported()) {
    analyticsInstance = getAnalytics(firebaseApp)
  }
}

/** Logs SPA navigations for GA4. Product usage only; ads are served separately by AdSense. */
export function logScreenView(path: string) {
  if (!analyticsInstance) return
  logEvent(analyticsInstance, 'page_view', { page_path: path })
}
