import { readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { afterEach, describe, expect, it, vi } from 'vitest'
import {
  HOME_CANONICAL,
  PUBLIC_CANONICALS,
  canonicalUrlForPath,
  htmlWithCanonical,
} from './public-canonical'
import { setCanonicalLink } from './set-canonical-link'

const root = join(dirname(fileURLToPath(import.meta.url)), '../..')
const shell = `<html><head><link rel="canonical" href="https://moneyplann.com/" /></head></html>`

describe('canonicalUrlForPath', () => {
  it('gives login, faq, and privacy their own URLs', () => {
    expect(canonicalUrlForPath('/login')).toBe('https://moneyplann.com/login')
    expect(canonicalUrlForPath('/login/')).toBe('https://moneyplann.com/login')
    expect(canonicalUrlForPath('/faq')).toBe('https://moneyplann.com/faq')
    expect(canonicalUrlForPath('/privacy')).toBe('https://moneyplann.com/privacy')
  })

  it('keeps the homepage and the signed-in app on the homepage URL', () => {
    expect(canonicalUrlForPath('/')).toBe(HOME_CANONICAL)
    expect(canonicalUrlForPath('/app/expenses')).toBe(HOME_CANONICAL)
    expect(canonicalUrlForPath('/app/accounts')).toBe(HOME_CANONICAL)
  })
})

describe('htmlWithCanonical', () => {
  it('replaces the canonical href', () => {
    expect(htmlWithCanonical(shell, 'https://moneyplann.com/privacy')).toContain(
      'href="https://moneyplann.com/privacy"',
    )
  })

  it('changes only the canonical href in the real homepage', () => {
    const html = readFileSync(join(root, 'index.html'), 'utf8')
    expect(html).toContain(`href="${HOME_CANONICAL}"`)

    for (const page of PUBLIC_CANONICALS) {
      const next = htmlWithCanonical(html, page.url)
      expect(htmlWithCanonical(next, HOME_CANONICAL)).toBe(html)
      expect(next).toContain(`href="${page.url}"`)
      expect(next).not.toContain(`href="${HOME_CANONICAL}"`)
    }
  })
})

describe('setCanonicalLink', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('updates the existing canonical link and leaves the other head links', () => {
    const canonical = { rel: 'canonical', href: HOME_CANONICAL }
    const icon = { rel: 'icon', href: '/favicon.ico' }
    const links = [icon, canonical]
    vi.stubGlobal('document', {
      querySelector(selector: string) {
        if (selector !== 'link[rel="canonical"]') return null
        return links.find((link) => link.rel === 'canonical') ?? null
      },
      createElement: () => ({ rel: '', href: '' }),
      head: {
        appendChild(link: { rel: string; href: string }) {
          links.push(link)
        },
      },
    })

    setCanonicalLink('/privacy')
    expect(canonical.href).toBe('https://moneyplann.com/privacy')
    expect(icon.href).toBe('/favicon.ico')
    expect(links).toHaveLength(2)

    setCanonicalLink('/app/expenses')
    expect(canonical.href).toBe(HOME_CANONICAL)
    expect(links).toHaveLength(2)
  })
})

describe('public page deploys', () => {
  const toml = readFileSync(join(root, 'netlify.toml'), 'utf8')
  const sitemap = readFileSync(join(root, 'public/sitemap.xml'), 'utf8')

  it('serves each public page its own HTML before the app fallback', () => {
    const fallbackAt = toml.indexOf('from = "/*"')
    expect(fallbackAt).toBeGreaterThan(-1)
    expect(toml.slice(fallbackAt)).toContain('to = "/index.html"')
    expect(toml.slice(fallbackAt)).toContain('status = 200')

    for (const page of PUBLIC_CANONICALS) {
      const file = `${page.path}/index.html`
      for (const from of [page.path, `${page.path}/`]) {
        const rule = `from = "${from}"`
        const at = toml.indexOf(rule)
        expect(at).toBeGreaterThan(-1)
        expect(at).toBeLessThan(fallbackAt)
        const block = toml.slice(at, toml.indexOf('[[redirects]]', at + 1))
        expect(block).toContain(`to = "${file}"`)
        expect(block).toContain('status = 200')
      }
      expect(sitemap).toContain(`<loc>${page.url}</loc>`)
    }

    expect(sitemap).toContain(`<loc>${HOME_CANONICAL}</loc>`)
    expect(toml).not.toContain('from = "/app')
  })
})
