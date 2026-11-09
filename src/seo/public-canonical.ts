/** Official URL for each public page. Logged-in app routes stay on the homepage URL. */
export const HOME_CANONICAL = 'https://moneyplann.com/'

export const PUBLIC_CANONICALS = [
  { path: '/login', url: 'https://moneyplann.com/login' },
  { path: '/faq', url: 'https://moneyplann.com/faq' },
  { path: '/privacy', url: 'https://moneyplann.com/privacy' },
] as const

export function canonicalUrlForPath(path: string): string {
  const normalized = path.length > 1 && path.endsWith('/') ? path.slice(0, -1) : path
  return PUBLIC_CANONICALS.find((page) => page.path === normalized)?.url ?? HOME_CANONICAL
}

export function htmlWithCanonical(html: string, canonicalUrl: string): string {
  const next = html.replace(
    /<link rel="canonical" href="[^"]*"\s*\/>/,
    `<link rel="canonical" href="${canonicalUrl}" />`,
  )
  if (next === html) {
    throw new Error('canonical link not found in HTML')
  }
  return next
}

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
