import { readdirSync, readFileSync, statSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { config, findIconDefinition, type IconName } from '@fortawesome/fontawesome-svg-core'
import { describe, expect, it } from 'vitest'
import { categoryIconForName } from '@/lib/categoryIcons'
import './fontawesome'

const root = join(dirname(fileURLToPath(import.meta.url)), '../..')
const srcRoot = join(root, 'src')

function walkFiles(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name)
    return statSync(path).isDirectory() ? walkFiles(path) : [path]
  })
}

function collectUiIconNames(): string[] {
  const names = new Set<string>()

  for (const file of walkFiles(srcRoot)) {
    if (file.endsWith('.spec.ts') || file.endsWith('.test.ts')) continue
    if (!file.endsWith('.vue') && !file.endsWith('.ts')) continue

    const source = readFileSync(file, 'utf8')

    for (const match of source.matchAll(/\bicon=["']([a-z0-9-]+)["']/g)) {
      names.add(match[1])
    }

    for (const match of source.matchAll(/\bicon:\s*['"]([a-z0-9-]+)['"]/g)) {
      names.add(match[1])
    }

    for (const match of source.matchAll(/:icon="([^"]+)"/g)) {
      for (const quoted of match[1].matchAll(/[?:]\s*'([a-z0-9-]+)'/g)) {
        names.add(quoted[1])
      }
    }
  }

  const categoryIcons = readFileSync(join(srcRoot, 'lib/categoryIcons.ts'), 'utf8')
  for (const match of categoryIcons.matchAll(/:\s*'([a-z0-9-]+)'/g)) {
    names.add(match[1])
  }
  names.add(categoryIconForName('unknown-category'))

  return [...names].sort()
}

describe('Font Awesome icons under production CSP', () => {
  it('does not inject a runtime style tag that production CSP would block', () => {
    expect(config.autoAddCss).toBe(false)
  })

  it('bundles the SVG stylesheet that keeps icons at 1em', () => {
    const plugin = readFileSync(join(srcRoot, 'plugins/fontawesome.ts'), 'utf8')
    expect(plugin).toContain("import '@fortawesome/fontawesome-svg-core/styles.css'")

    const css = readFileSync(
      join(root, 'node_modules/@fortawesome/fontawesome-svg-core/styles.css'),
      'utf8',
    )
    expect(css).toMatch(/\.svg-inline--fa\s*\{[^}]*height:\s*1em/s)
  })

  it('registers Font Awesome from the app entry so the stylesheet ships with the bundle', () => {
    const main = readFileSync(join(srcRoot, 'main.ts'), 'utf8')
    expect(main).toContain("from './plugins/fontawesome'")
    expect(main).toContain('registerFontAwesome(app)')
  })

  it('keeps production CSP from allowing inline style tags', () => {
    const toml = readFileSync(join(root, 'netlify.toml'), 'utf8')
    expect(toml).toContain("style-src 'self'")
    expect(toml).not.toContain("style-src 'self' 'unsafe-inline'")
  })

  it('registers every icon the UI asks for', () => {
    const used = collectUiIconNames()
    expect(used).toEqual(expect.arrayContaining(['arrow-left', 'gear', 'utensils']))

    const missing = used.filter(
      (iconName) => !findIconDefinition({ prefix: 'fas', iconName: iconName as IconName }),
    )
    expect(missing).toEqual([])
  })
})
