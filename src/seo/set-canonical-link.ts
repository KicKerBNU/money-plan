import { canonicalUrlForPath } from './public-canonical'

/** Updates the live page's canonical link. Kept out of the Vite config module, which has no DOM types. */
export function setCanonicalLink(path: string) {
  if (typeof document === 'undefined') return
  let link = document.querySelector<HTMLLinkElement>('link[rel="canonical"]')
  if (!link) {
    link = document.createElement('link')
    link.rel = 'canonical'
    document.head.appendChild(link)
  }
  link.href = canonicalUrlForPath(path)
}
